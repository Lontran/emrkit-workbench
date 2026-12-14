import { useEffect, useMemo, useRef, useState } from 'react'
import { createAssessmentPlugins } from 'virtual:emrkit-assessment'
import {
  AddProgressNoteDialog,
  DocumentOutline,
  EditorToolbar,
  EmrConfigProvider,
  EmrEditor,
  EmrEditorProvider,
  EmrTree,
  EmrTreeContextMenu,
  LoadDocumentDialog,
  QualityControlPanel,
  ROLE_OPTIONS,
  SaveDocumentDialog,
  TemplateSelectorDialog,
  useCurrentUser,
  useEmrRecordTree,
  useWorkMode,
  WORK_MODE_OPTIONS,
} from 'emreditor'
import type { EmrConfig, EmrDocumentKind, EmrEditorRef, EmrTreeNode } from 'emreditor'
import { admissionExampleFields, admissionExampleId, createDemoRepository, createDemoTree, progressNoteTypes, seedDemoData } from './demo'
import { createDemoDataSource, patients } from './demo-patients'
import type { DemoPatient } from './demo-patients'

const dictionary = {
  sys_dept: [{ label: '全科医学科', value: 'demo-medicine' }, { label: '普外科', value: 'demo-surgery' }],
  sys_staff: [{ label: '示例医师 A', value: 'demo-physician-a' }, { label: '示例医师 B', value: 'demo-physician-b' }],
}

function Controls({ patientLabel, onSwitchPatient, switching, readonly, setReadonly, showTree, setShowTree }: {
  patientLabel: string
  onSwitchPatient: () => void
  switching: boolean
  readonly: boolean
  setReadonly: (value: boolean) => void
  showTree: boolean
  setShowTree: (value: boolean) => void
}) {
  const { workMode, setWorkMode } = useWorkMode()
  const { currentUser, setCurrentUser } = useCurrentUser()

  return (
    <header className="workbench-bar">
      <strong>EMRKit</strong>
      <div className="controls mode-controls" role="group" aria-label="工作模式">
        {WORK_MODE_OPTIONS.map(({ value, label }) => (
          <button type="button" key={value} aria-pressed={workMode === value} onClick={() => setWorkMode(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls role-controls" role="group" aria-label="演示角色">
        {ROLE_OPTIONS.map(({ value, label }) => (
          <button type="button" key={value} aria-pressed={currentUser.role === value}
            onClick={() => setCurrentUser({ id: value, name: label, role: value })}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls view-controls">
        <label><input type="checkbox" checked={readonly} onChange={event => setReadonly(event.target.checked)} />只读</label>
        <label><input type="checkbox" checked={showTree} onChange={event => setShowTree(event.target.checked)} />病历导航</label>
        <button type="button" disabled={switching} onClick={onSwitchPatient}>切换患者</button>
        <span aria-live="polite">{patientLabel}</span>
      </div>
    </header>
  )
}

function Workspace({ patient, onSwitchPatient }: { patient: DemoPatient; onSwitchPatient: () => void }) {
  const repository = useMemo(() => createDemoRepository(patient), [patient])
  const tree = useMemo(() => createDemoTree(patient), [patient])
  const config = useMemo<EmrConfig>(() => ({
    demo: true,
    locale: 'zh-CN',
    repository,
    progressNoteTypes,
    dataSource: createDemoDataSource(patient),
    dataDictionary: {
      getOptions: async code => dictionary[code as keyof typeof dictionary] ?? [],
    },
  }), [patient, repository])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    seedDemoData(repository, patient).then(() => {
      if (active) setReady(true)
    }, () => {
      if (active) setError(true)
    })
    return () => { active = false }
  }, [repository, patient])

  if (error) return <p role="alert" className="startup">无法初始化演示模板。请检查浏览器是否允许本地存储，再重新加载。</p>
  if (!ready) return <p role="status" className="startup">正在载入演示模板…</p>

  return (
    <EmrEditorProvider>
      <EmrConfigProvider config={config}>
        <Workbench tree={tree} patient={patient} onSwitchPatient={onSwitchPatient} />
      </EmrConfigProvider>
    </EmrEditorProvider>
  )
}

function Workbench({ tree, patient, onSwitchPatient }: {
  tree: EmrTreeNode
  patient: DemoPatient
  onSwitchPatient: () => void
}) {
  const assessmentPlugins = useMemo(() => createAssessmentPlugins(() => ({
    patientId: patient.id,
    patientName: patient.values['patient.name'],
    gender: patient.values['patient.gender'],
    bedNo: patient.values['patient.bed'],
    inpatientNo: patient.values['patient.mrn'],
    departmentName: patient.values['patient.dept'],
  })), [patient])
  const records = useEmrRecordTree({ initialTree: tree })
  const editorRef = useRef<EmrEditorRef>(null)
  const { currentRecordId, saveCurrent } = records
  const [showTree, setShowTree] = useState(true)
  const [showOutline, setShowOutline] = useState(true)
  const [showQc, setShowQc] = useState(false)
  const [readonly, setReadonly] = useState(false)
  const [saveKind, setSaveKind] = useState<EmrDocumentKind>()
  const [showLoad, setShowLoad] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [switchError, setSwitchError] = useState('')
  const recordName = records.treeData.children?.find(node => node.id === records.selectedId)?.label
  const savingOpenRecord = saveKind === 'emr' && Boolean(recordName)

  useEffect(() => {
    if (currentRecordId !== admissionExampleId(patient)) return
    const editor = editorRef.current
    const document = editor?.getDocumentData()
    if (!editor || !document?.body) return

    const seedKey = 'emrkit-workbench:' + patient.id + ':filled-example-v2'
    if (localStorage.getItem(seedKey)) return
    let active = true
    const belongsToExample = () => active && editor.getDocumentData()?.id === document.id

    const fillExample = async () => {
      const values = editor.getFieldValues()
      for (const { fieldId, value, placeholder } of admissionExampleFields(patient)) {
        const currentValue = values[fieldId]?.trim() ?? ''
        if (currentValue && currentValue !== placeholder) continue
        if (!belongsToExample() || !await editor.setFieldValue(fieldId, value)) return
      }
      if (!belongsToExample()) return
      await saveCurrent(true)
      if (belongsToExample()) localStorage.setItem(seedKey, '1')
    }

    void fillExample().catch(() => {
      if (active) setSwitchError('本地样例没有保存成功，请使用工具栏保存病历。')
    })
    return () => { active = false }
  }, [currentRecordId, patient, saveCurrent])

  async function switchPatient() {
    setSwitching(true)
    setSwitchError('')
    try {
      await records.saveCurrent()
      onSwitchPatient()
    } catch {
      setSwitchError('请先保存当前病历，再切换患者。')
      setSwitching(false)
    }
  }

  return (
    <div className="workbench">
      <Controls patientLabel={patient.label} onSwitchPatient={() => void switchPatient()} switching={switching}
        readonly={readonly} setReadonly={setReadonly} showTree={showTree} setShowTree={setShowTree} />
      {switchError && <p role="alert" className="startup">{switchError}</p>}
      <EditorToolbar
        onSaveTemplate={() => setSaveKind('template')}
        onSaveEmr={() => setSaveKind('emr')}
        onLoadTemplate={() => setShowLoad(true)}
        showOutline={showOutline}
        onToggleOutline={() => setShowOutline(value => !value)}
        showTree={showTree}
        enableRecordTree
        onToggleTree={() => setShowTree(value => !value)}
        showQc={showQc}
        onToggleQc={() => setShowQc(value => !value)}
      />
      <main className="editor-layout" aria-label="电子病历工作台">
        <aside className="record-tree" hidden={!showTree} aria-label="病历导航">
          <EmrTree data={records.treeData} selectedId={records.selectedId}
            onSelect={records.handleTreeSelect} onContextMenu={records.handleTreeContextMenu} />
        </aside>
        <EmrEditor ref={editorRef} plugins={assessmentPlugins} readonly={readonly} style={{ flex: 1, minWidth: 0 }} />
        {showOutline && <DocumentOutline />}
        {showQc && <QualityControlPanel />}
      </main>
      <EmrTreeContextMenu {...records.contextMenu} onClose={records.closeContextMenu}
        onAddProgressNote={records.openAddProgressNote} onAddDocument={records.openAddDocument}
        onDeleteDocument={records.handleDeleteDocument} />
      {records.pendingTemplateNode && (
        <TemplateSelectorDialog documentLabel={records.pendingTemplateNode.label}
          onConfirm={records.confirmTemplate} onClose={records.cancelTemplate} />
      )}
      <AddProgressNoteDialog open={records.addProgressNoteOpen}
        onConfirm={records.confirmAddProgressNote} onClose={records.cancelAddProgressNote} />
      {saveKind && (
        <SaveDocumentDialog kind={saveKind} defaultName={savingOpenRecord ? recordName : undefined}
          saveEmr={savingOpenRecord ? status => records.saveCurrent(true, status) : undefined}
          onClose={() => setSaveKind(undefined)} />
      )}
      {showLoad && <LoadDocumentDialog kind="template" onClose={() => setShowLoad(false)} />}
    </div>
  )
}

export function App() {
  const [patientIndex, setPatientIndex] = useState(0)
  const patient = patients[patientIndex]

  return <Workspace key={patient.id} patient={patient}
    onSwitchPatient={() => setPatientIndex(index => (index + 1) % patients.length)} />
}
