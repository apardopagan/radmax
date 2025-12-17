'use server'

import { PrismaClient } from '@prisma/client'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { revalidatePath } from 'next/cache'

// --- DATABASE CONNECTION (Private) ---
const globalForPrisma = global as unknown as { prisma: PrismaClient }
const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// --- 1. AI GENERATION ---
export async function generateImpression(findings: string) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return "Error: API Key missing."

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    
    // CHANGED: Switched to 'gemini-pro' to fix the 404 error
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    const result = await model.generateContent(`
      You are an expert radiologist. 
      Summarize the following findings into a concise, professional Impression. 
      Use standard medical terminology. Do not include a preamble.
      
      FINDINGS:
      ${findings}
    `)
    return result.response.text()
  } catch (error: any) {
    console.error("AI Error:", error.message)
    return "System Note: AI Service unavailable. Please try again."
  }
}

// --- 2. REPORT MANAGEMENT ---
export async function saveReport(data: { indication: string, findings: string, impression: string }) {
  await prisma.report.create({
    data: {
      indication: data.indication,
      findings: data.findings,
      impression: data.impression,
      status: 'Signed',
      accessionId: `RAD-${Math.floor(Math.random() * 10000)}`,
      patientName: "Anonymous Patient",
      examType: "General Exam"
    }
  })
  revalidatePath('/history')
}

export async function getReports() {
  return await prisma.report.findMany({ orderBy: { createdAt: 'desc' } })
}

// --- 3. SHORTCUT MANAGEMENT ---
export async function getShortcuts() {
  return await prisma.shortcut.findMany({ orderBy: { trigger: 'asc' } })
}

export async function createShortcut(trigger: string, expansion: string, type: string) {
  try {
    await prisma.shortcut.create({ data: { trigger, expansion, type } })
    revalidatePath('/shortcuts')
    return { success: true }
  } catch (e) {
    return { success: false, error: "Trigger already exists" }
  }
}

export async function deleteShortcut(id: number) {
  await prisma.shortcut.delete({ where: { id } })
  revalidatePath('/shortcuts')
}

export async function updateShortcut(id: number, data: { trigger: string, expansion: string, type: string }) {
  await prisma.shortcut.update({ where: { id }, data })
  revalidatePath('/shortcuts')
}

// --- 4. TEMPLATE MANAGEMENT ---
export async function getTemplates() {
  return await prisma.template.findMany({ orderBy: { name: 'asc' } })
}

export async function createTemplate(name: string, content: string) {
  await prisma.template.create({ data: { name, content } })
  revalidatePath('/templates')
}

export async function deleteTemplate(id: number) {
  await prisma.template.delete({ where: { id } })
  revalidatePath('/templates')
}

// --- 5. SYSTEM SETTINGS ---
export async function resetSystem() {
  // Deletes ALL data. Be careful!
  await prisma.report.deleteMany({})
  await prisma.shortcut.deleteMany({})
  await prisma.template.deleteMany({})
  
  revalidatePath('/report')
  revalidatePath('/history')
  revalidatePath('/shortcuts')
  revalidatePath('/templates')
  return { success: true }
}