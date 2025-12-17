import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // 1. Clear existing data to avoid duplicates
  await prisma.report.deleteMany()
  await prisma.template.deleteMany()

  // 2. Define the Templates
  // Since we are using SQLite, we stringify the JSON body.
  const ctAbdomenBody = JSON.stringify([
    { id: "indication", label: "Indication", required: true },
    { id: "technique", label: "Technique", required: true },
    { id: "findings", label: "Findings", required: true },
    { id: "measurements", label: "Measurements", required: false },
    { id: "impression", label: "Impression", required: true },
    { id: "patientImpression", label: "Patient Summary", required: false },
  ])

  const cxrBody = JSON.stringify([
    { id: "indication", label: "Indication", required: true },
    { id: "findings", label: "Findings", required: true },
    { id: "impression", label: "Impression", required: true },
  ])

  // 3. Insert into Database
  await prisma.template.create({
    data: {
      title: "CT Abdomen/Pelvis w/ Contrast",
      body: ctAbdomenBody, 
    }
  })

  await prisma.template.create({
    data: {
      title: "Chest X-Ray (2 Views)",
      body: cxrBody,
    }
  })

  console.log("✅ Database has been seeded with templates!")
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