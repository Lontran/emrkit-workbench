declare module 'virtual:emrkit-assessment' {
  import type { EmrEditorProps } from 'emreditor'

  export function createAssessmentPlugins(getContext: () => {
    patientId: string
    patientName: string
    gender: string
    bedNo: string
    inpatientNo: string
    departmentName: string
  }): NonNullable<EmrEditorProps['plugins']>
}
