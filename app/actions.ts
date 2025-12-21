'use server'

import { PrismaClient } from '@prisma/client'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { revalidatePath } from 'next/cache'
import { getServerSession } from "next-auth"
import bcrypt from 'bcryptjs'

const globalForPrisma = global as unknown as { prisma: PrismaClient }
const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// --- HELPER: GET CURRENT USER ---
async function getCurrentUser() {
  const session = await getServerSession()
  if (!session?.user?.email) return null
  return await prisma.user.findUnique({ 
    where: { email: session.user.email },
    include: { company: true } 
  })
}

// --- 1. SUPER ADMIN: Create a New Company ---
export async function createCompany(name: string) {
  const user = await getCurrentUser()
  if (user?.role !== 'SUPER_ADMIN') return { success: false, error: "Unauthorized" }
  await prisma.company.create({ data: { name } })
  return { success: true }
}

// --- 2. ADMIN: Create User ---
export async function createUser(formData: FormData) {
  const requester = await getCurrentUser()
  if (!requester || (requester.role !== 'ADMIN' && requester.role !== 'SUPER_ADMIN')) {
    return { success: false, error: "Unauthorized" }
  }

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const role = formData.get('role') as string
  
  if (!email || !password || !name) return { success: false, error: "Missing fields" }

  let targetCompanyId = requester.companyId
  if (!targetCompanyId) return { success: false, error: "You must belong to a company to create users." }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { success: false, error: "User already exists" }

  const hashedPassword = await bcrypt.hash(password, 10)
  
  await prisma.user.create({
    data: {
      name, email, password: hashedPassword, role: role || 'DOCTOR', companyId: targetCompanyId
    }
  })

  revalidatePath('/admin')
  return { success: true }
}

// --- 3. FETCH USERS ---
export async function getCompanyUsers() {
  const user = await getCurrentUser()
  if (!user || !user.companyId) return []
  return await prisma.user.findMany({
    where: { companyId: user.companyId },
    orderBy: { role: 'asc' },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  })
}

// --- 4. DYNAMIC AI GENERATION (UPDATED) ---
// THIS IS THE FIX: Added 'specialty' as a second parameter
export async function generateImpression(findings: string, specialty: string = "Radiology") {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error("API Key missing")
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    // Dynamic Prompt based on Specialty
    let roleDescription = "an expert Radiologist"
    let taskDescription = "Write a Clinical Impression and a Patient Summary."

    if (specialty === "Behavioral Health") {
      roleDescription = "an expert Behavioral Therapist or Psychiatrist"
      taskDescription = "Write a 'Treatment Plan/Assessment' and a 'Patient-Friendly Summary'."
    } else if (specialty === "General Medicine") {
      roleDescription = "an expert Primary Care Physician"
      taskDescription = "Write a 'Clinical Assessment' and a 'Patient Instructions' list."
    }

    const prompt = `
      Act as ${roleDescription}.
      Task: ${taskDescription}
      Input Data: ${findings}
      
      Return strictly JSON: { "clinical": "...", "patient": "..." }
    `

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    
    // Sanitize JSON
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim()
    return JSON.parse(cleanedText)
  } catch (e) { return { clinical: "Error generating report.", patient: "Please try again." } }
}

// --- 5. REPORT & TEMPLATE MANAGEMENT ---
export async function saveReport(data: any) {
  const user = await getCurrentUser()
  if (!user) return
  await prisma.report.create({
    data: { ...data, userId: user.id, status: 'Signed', accessionId: `R-${Date.now()}` }
  })
  revalidatePath('/history')
}

export async function getReports() {
  const user = await getCurrentUser()
  if (!user) return []
  return await prisma.report.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } })
}

export async function getTemplates() {
  const user = await getCurrentUser()
  if (!user) return []
  return await prisma.template.findMany({ where: { userId: user.id }, orderBy: { name: 'asc' } })
}

export async function createTemplate(name: string, content: string, modality: string, isNormal: boolean) {
  const user = await getCurrentUser()
  if (!user) return
  await prisma.template.create({ data: { name, content, modality, isNormal, userId: user.id } })
  revalidatePath('/templates')
}

export async function toggleFavorite(id: number, isFavorite: boolean) {
  await prisma.template.update({ where: { id }, data: { isFavorite } })
  revalidatePath('/templates')
}

export async function deleteTemplate(id: number) {
  await prisma.template.delete({ where: { id } })
  revalidatePath('/templates')
}