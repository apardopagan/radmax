import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = 'admin@hospital.com'
  const password = 'securepassword123'
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create the Admin User
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: hashedPassword,
      name: 'Chief Administrator',
      role: 'ADMIN'
    }
  })

  console.log(`✅ Admin created: ${email} / ${password}`)
  
  // Optional: Seed a Doctor account too
  const docPass = await bcrypt.hash('doctor123', 10)
  await prisma.user.upsert({
    where: { email: 'dr.smith@hospital.com' },
    update: {},
    create: {
      email: 'dr.smith@hospital.com',
      password: docPass,
      name: 'Dr. Smith',
      role: 'DOCTOR'
    }
  })
  console.log(`✅ Doctor created: dr.smith@hospital.com / doctor123`)
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })