import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 1. Create the Master Company
  const company = await prisma.company.create({
    data: { name: 'RadMax Headquarters' }
  })
  console.log(`🏢 Created Company: ${company.name}`)

  // 2. Create the Super Admin
  const hashedPassword = await bcrypt.hash('master123', 10)
  
  const admin = await prisma.user.upsert({
    where: { email: 'ceo@radmax.com' },
    update: {},
    create: {
      email: 'ceo@radmax.com',
      password: hashedPassword,
      name: 'RadMax CEO',
      role: 'SUPER_ADMIN',
      companyId: company.id
    }
  })
  
  console.log(`👤 Created Super Admin: ceo@radmax.com / master123`)

  // 3. Create a Demo Hospital for testing
  const hospital = await prisma.company.create({
    data: { name: 'Miami General Hospital' }
  })
  
  const hospitalAdminPass = await bcrypt.hash('admin123', 10)
  await prisma.user.create({
    data: {
      email: 'admin@miamigen.com',
      password: hospitalAdminPass,
      name: 'Miami Admin',
      role: 'ADMIN',
      companyId: hospital.id
    }
  })
  console.log(`🏥 Created Hospital Admin: admin@miamigen.com / admin123`)
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })