import type { EmrDataSource, EmrDataSourceField } from 'emreditor'

const patientFields = [
  { key: 'patient.name', label: '姓名', group: '病人信息' },
  { key: 'patient.mrn', label: '住院号', group: '病人信息' },
  { key: 'patient.gender', label: '性别', group: '病人信息' },
  { key: 'patient.age', label: '年龄', group: '病人信息' },
  { key: 'patient.birthDate', label: '出生日期', group: '病人信息' },
  { key: 'patient.nation', label: '民族', group: '病人信息' },
  { key: 'patient.maritalStatus', label: '婚姻状况', group: '病人信息' },
  { key: 'patient.birthPlace', label: '出生地', group: '病人信息' },
  { key: 'patient.nativePlace', label: '籍贯', group: '病人信息' },
  { key: 'patient.occupation', label: '职业', group: '病人信息' },
  { key: 'patient.address', label: '现住址', group: '联系信息' },
  { key: 'patient.emergencyContactName', label: '联系人姓名', group: '联系信息' },
  { key: 'patient.emergencyContactRelation', label: '联系人与患者关系', group: '联系信息' },
  { key: 'patient.dept', label: '科别', group: '就诊信息' },
  { key: 'patient.bed', label: '床号', group: '就诊信息' },
  { key: 'patient.diagnosis', label: '诊断', group: '就诊信息' },
  { key: 'visit.admittedAt', label: '入院时间', group: '就诊信息' },
  { key: 'visit.dischargeDate', label: '出院日期', group: '就诊信息' },
  { key: 'visit.count', label: '住院次数', group: '就诊信息' },
] satisfies EmrDataSourceField[]

export interface DemoPatient {
  id: string
  label: string
  values: Readonly<Record<string, string>>
  recordedAt: string
  admissionHistory: Readonly<Record<string, string>>
}

export const patients: readonly DemoPatient[] = [
  {
    id: 'demo-001',
    label: 'DEMO-1001 · 林小舟',
    recordedAt: '2026-12-03 10:10',
    admissionHistory: {
      chief_complaint: '间断咳嗽三天。',
      present_illness: '三天前开始咳嗽，活动后较明显，今天到院就诊。',
      past_history: '既往资料由模拟问诊提供。',
    },
    values: {
      'patient.name': '林小舟',
      'patient.mrn': 'DEMO-1001',
      'patient.gender': '女',
      'patient.age': '42',
      'patient.birthDate': '1984-05-18',
      'patient.nation': '汉族',
      'patient.maritalStatus': '已婚',
      'patient.birthPlace': '成都市',
      'patient.nativePlace': '四川',
      'patient.occupation': '教师',
      'patient.address': '示例市教学路（虚构）',
      'patient.emergencyContactName': '林家属',
      'patient.emergencyContactRelation': '家属',
      'patient.dept': '全科医学科',
      'patient.bed': '12',
      'patient.diagnosis': '咳嗽待查',
      'visit.admittedAt': '2026-12-03 09:30',
      'visit.dischargeDate': '2026-12-08',
      'visit.count': '1',
    },
  },
  {
    id: 'demo-002',
    label: 'DEMO-1002 · 周一帆',
    recordedAt: '2026-12-05 15:00',
    admissionHistory: {
      chief_complaint: '间歇性腹痛两天。',
      present_illness: '两天前出现腹部不适，活动后加重，今天到院登记。',
      past_history: '既往资料由模拟问诊提供。',
    },
    values: {
      'patient.name': '周一帆',
      'patient.mrn': 'DEMO-1002',
      'patient.gender': '男',
      'patient.age': '59',
      'patient.birthDate': '1967-08-16',
      'patient.nation': '汉族',
      'patient.maritalStatus': '已婚',
      'patient.birthPlace': '绵阳市',
      'patient.nativePlace': '四川',
      'patient.occupation': '工程师',
      'patient.address': '示例市实训路（虚构）',
      'patient.emergencyContactName': '周家属',
      'patient.emergencyContactRelation': '家属',
      'patient.dept': '普外科',
      'patient.bed': '28',
      'patient.diagnosis': '腹痛待查',
      'visit.admittedAt': '2026-12-05 14:20',
      'visit.dischargeDate': '2026-12-11',
      'visit.count': '2',
    },
  },
]

export function createDemoDataSource(patient: DemoPatient): EmrDataSource {
  return {
    listFields: () => patientFields,
    getValue: key => patient.values[key] ?? '',
  }
}
