import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 1. Create a Therapy Company
  const therapyClinic = await prisma.company.create({
    data: { 
      name: 'MindMax Therapy Center',
      specialty: 'Behavioral Health' // <--- The system reads this
    }
  })
  
  // 2. Create a Therapist User
  const password = await bcrypt.hash('therapy123', 10)
  await prisma.user.create({
    data: {
      email: 'therapist@mindmax.com',
      password: password,
      name: 'Dr. Freud',
      role: 'DOCTOR',
      companyId: therapyClinic.id
    }
  })

  console.log(`🧠 Created Therapist: therapist@mindmax.com / therapy123`)
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })