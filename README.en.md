# EMRKit Workbench

[简体中文](README.md) · English

EMRKit Workbench is an electronic medical record (EMR) demo built with emreditor. Explore clinical documentation, structured fields, tables, document outlines, template design, role-based review, and simulated quality checks. The demo patients and records are fictional. Edits are saved in your current browser.

[Visit the EMRKit website](https://emrkit.pages.dev/) for a feature overview and a look at the product interface. To try editing records yourself, run the workbench locally using the steps below.

## Run locally

Install Node.js 22 and pnpm 10.33.2, and make sure the system `tar` command is available. Obtain a **licensed emreditor distribution package** compatible with your deployment and save it as `.local/emreditor.tgz` in the project directory. The person building the workbench supplies the package and license.

```sh
pnpm run setup
pnpm typecheck
pnpm dev
```

Open the URL printed in the terminal. Run `pnpm build` to create a production build and `pnpm preview` to serve it locally. Setup reports missing packages, incompatible interfaces, and any source files or source maps it detects. The production build contains the editor runtime and must be distributed according to the component license.

## Try the workbench

1. Open “入院记录（平台样例）” (Admission Record Sample) to see a record with a chief complaint and medical history filled in. Click “切换患者” (Switch Patient) and reopen the sample to compare the two patients’ names, admission numbers, bed numbers, and encounter details.
2. Click “入院记录” (Admission Record) and select the matching template to create a record. The original platform binding keys populate the header and body with patient data. Edit the record, insert a table, or jump to a field using the document outline.
3. Right-click “病程记录” (Progress Notes) and choose “新增病程记录” (New Progress Note). The note type determines which templates are available.
4. Switch to “模板设计” (Template Design) to insert fields bound to patient data. Return to “病历书写” (Record Editing) and choose the simulated supervising physician or quality reviewer role to try tracked revisions and quality checks.

## Templates and demo data

| Type | Templates from the platform library |
| --- | --- |
| Clinical documents | Admission record, progress notes, consultation record, discharge record, operative report, and surgical informed consent |
| Progress note sections | Initial progress note, daily progress note, preoperative summary, first postoperative progress note, and department transfer note |

The built-in templates come from the document and progress note libraries in `erm-cloud-platform`. They retain their paragraphs, headers and footers, tables, structured fields, and signature placeholders. The demo files use generic institution names. Both sample patients use the platform’s original `patient.*` and `visit.*` binding keys, and each has a separate admission example.

On upgrade, the workbench updates unmodified built-in templates and preserves local records and edited templates. Related EMRKit features include temperature charts, printing, and archiving.

## Assessment forms in a record

With a licensed component package that includes the `emreditor/assessment-demo` entry point, place the cursor in the document body and choose “插入 → 评估表” (Insert → Assessment Form). Select and fill out the catheter dislodgement risk assessment or the venous thromboembolism (VTE) risk assessment. The form uses the current demo patient’s details and is saved locally with the record.

## Product screenshots

### Structured assessment form

![Catheter dislodgement risk assessment in the form designer](docs/screenshots/assessment-form.png)

### Temperature chart

![Vital signs plotted on a temperature chart with the data entry dialog open](docs/screenshots/temperature-chart.png)

### AI-assisted clinical documentation

![Suggested continuation of a daily progress note](docs/screenshots/ai-assisted-writing.png)

### Real-time quality checks on the inpatient record summary

![Inpatient record summary with real-time quality check results in the right pane](docs/screenshots/realtime-quality-control.png)

### Copy and paste with formatting

![Formatted text copied from a Word or WPS document into the medical record editor](docs/screenshots/formatted-paste.png)

The workbench source is available under the [MIT License](LICENSE).

## Contact the author

- Email [netwyd@qq.com](mailto:netwyd@qq.com)
- WeChat ID `netwyd`. When sending a friend request, please include the note “联系病历编辑器”.
