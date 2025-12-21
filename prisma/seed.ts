import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // 1. Clean the slate (Optional: Remove if you want to keep your manual templates)
  await prisma.template.deleteMany({})
  console.log('   - Cleared existing templates')

  // 2. Insert Real World Data
  const templates = [
    {
      name: "CT Abd/Pelvis w/o Contrast",
      modality: "CT Scan",
      isNormal: true,
      content: `CT ABDOMEN AND PELVIS WITHOUT INTRAVENOUS CONTRAST

CLINICAL INFORMATION: [ ]

TECHNIQUE: CT examination of the abdomen and pelvis was performed on a multi-detector helical CT scanner. 1 mm and 3mm axial images were reconstructed. 3 mm coronal and sagittal reconstructions were also obtained. No IV contrast was given. Water soluble oral contrast was not administered. Radiation Dose: DLP- [ ].

COMPARISON: [ ]

FINDINGS:
Lung Bases, Visualized Portion of Mediastinum: The lungs are incompletely visualized. The visualized portions of the bases are normal. The mediastinum is incompletely visualized. The visualized part of the heart and pericardium appear normal.

Liver: The liver appears normal in size and density. There are no liver masses.

Gallbladder and biliary tree: [ ]. The intrahepatic ducts are nondilated. The common bile duct is nondilated.

Pancreas: No definite pancreatic mass is seen. Evaluation for pancreatic masses is limited by the lack of contrast. The pancreatic duct appears normal.

Spleen: Given the lack of contrast, the spleen is unremarkable.

Adrenal glands: The right adrenal gland appears normal. The left adrenal gland appears normal.

Kidneys: The right kidney appears normal. There is no right hydronephrosis. The left kidney appears normal. There is no left hydronephrosis. There are no renal collecting system stones evident.

Urinary Bladder: The urinary bladder appears normal without contrast.

Reproductive Organs: [ ]. The right adnexa appears normal. The left adnexa appears normal.

GI Tract: The stomach appears normal. The small bowel appears normal. The colon appears normal. [ ]

Lymph Nodes: There are no enlarged retroperitoneal, pelvic, or mesenteric lymph nodes.

Aorta and IVC: The aorta is normal in caliber. There is no significant atherosclerotic burden. The IVC appears normal.

Abdominal wall: The abdominal wall and subcutaneous fat appear normal.

Bones: The bones appear normal.

Medical devices: None.

Other Findings: None.`
    },
    {
      name: "Normal Chest AP",
      modality: "X-Ray",
      isNormal: true,
      content: `EXAM: CHEST RADIOGRAPH (SINGLE VIEW)

INDICATION: [ ]

FINDINGS:
The lungs are clear without consolidation, effusion, or pneumothorax.
The cardiomediastinal silhouette is within normal limits.
Osseous structures are intact.
No acute osseous abnormality.

IMPRESSION:
No acute cardiopulmonary process.`
    },
    {
      name: "Acute Stroke (MCA)",
      modality: "CT Scan",
      isNormal: false, // This is an ABNORMAL template
      content: `EXAM: CT HEAD WITHOUT CONTRAST

INDICATION: Stroke protocol. Left sided weakness.

FINDINGS:
There is a large area of hypoattenuation involving the right frontal and parietal lobes consistent with an acute infarction in the right MCA territory.
There is associated sulcal effacement and mild mass effect with 2mm midline shift to the left.
No acute hemorrhage is seen.
The ventricles are [compressed].
The basal cisterns are patent.

IMPRESSION:
Large acute right MCA territory infarction with mild mass effect.`
    }
  ]

  for (const t of templates) {
    await prisma.template.create({ data: t })
  }

  console.log(`✅ Seeded ${templates.length} templates successfully.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })