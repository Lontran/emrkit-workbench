import { createDefaultDocumentData, createLocalDocumentRepository } from 'emreditor'
import type { EmrDocumentRepository, EmrEditorRef, EmrProgressNoteType, EmrTreeNode } from 'emreditor'
import type { DemoPatient } from './demo-patients'
import templateData from './templates.json'

type DocumentData = NonNullable<ReturnType<EmrEditorRef['getDocumentData']>>

const exampleName = '入院记录（平台样例）'
const admissionTemplate = templateData.find(template => template.id === 'demo-admission')

export function admissionExampleId(patient: DemoPatient) {
  return 'sample-' + patient.id + '-admission'
}

export function admissionExampleFields(patient: DemoPatient) {
  return (admissionTemplate?.documentData.body.customRanges ?? []).flatMap(range => {
    const { fieldId, fieldCode, sourceKey, value } = (range.properties ?? {}) as Record<string, unknown>
    const sample = sourceKey === 'system.datetime'
      ? patient.recordedAt
      : typeof fieldCode === 'string' ? patient.admissionHistory[fieldCode] : undefined
    return typeof fieldId === 'string' && sample
      ? [{ fieldId, value: sample, placeholder: typeof value === 'string' ? value.trim() : '' }]
      : []
  })
}

export const progressNoteTypes: EmrProgressNoteType[] = templateData.flatMap(template => template.noteType ? [{
  noteType: template.noteType,
  label: template.name,
  templateId: template.id,
  requiresReview: template.noteType === '001',
}] : [])

export function createDemoTree(patient: DemoPatient): EmrTreeNode {
  return {
    id: patient.id,
    label: patient.label,
    type: 'root',
    children: [
      { id: 'admission-sample', label: exampleName, type: 'document' },
      { id: 'admission', label: '入院记录', type: 'document' },
      { id: 'progress', label: '病程记录', type: 'document', templateId: 'demo-progress' },
      { id: 'consultation', label: '会诊记录单', type: 'document' },
      { id: 'surgery', label: '手术记录', type: 'document' },
      { id: 'consent', label: '手术知情同意书', type: 'document' },
      { id: 'discharge', label: '出院记录', type: 'document' },
    ],
  }
}

export function createDemoRepository(patient: DemoPatient) {
  return createLocalDocumentRepository(`emrkit-workbench:${patient.id}`)
}

function createDocumentSnapshot(id: string, name: string, data: unknown): DocumentData {
  const defaults = createDefaultDocumentData()
  const snapshot = structuredClone(data) as Partial<DocumentData> & { body: NonNullable<DocumentData['body']> }
  return {
    ...defaults,
    ...snapshot,
    id,
    title: name,
    body: { ...defaults.body, ...snapshot.body },
    documentStyle: { ...defaults.documentStyle, ...snapshot.documentStyle },
  }
}

export async function seedDemoData(repository: EmrDocumentRepository, patient: DemoPatient) {
  const templateVersion = `emrkit-workbench:${patient.id}:templates-v2`
  if (!localStorage.getItem(templateVersion)) {
    for (const template of templateData) {
      const existing = await repository.getById(template.id)
      if (existing && (existing.kind !== 'template' || existing.updatedAt !== existing.createdAt)) continue

      await repository.save({
        id: template.id,
        kind: 'template',
        name: template.name,
        description: template.description,
        noteType: template.noteType,
        documentData: createDocumentSnapshot(template.id, template.name, template.documentData),
      })
    }
    localStorage.setItem(templateVersion, '1')
  }

  const recordVersion = `emrkit-workbench:${patient.id}:example-v1`
  if (localStorage.getItem(recordVersion)) return
  const savedRecords = await repository.getAll('emr')
  if (admissionTemplate && !savedRecords.some(record => record.name === exampleName)) {
    const id = admissionExampleId(patient)
    await repository.save({
      id,
      kind: 'emr',
      name: exampleName,
      status: 'draft',
      documentData: createDocumentSnapshot(id, exampleName, admissionTemplate.documentData),
    })
  }
  localStorage.setItem(recordVersion, '1')
}
