'use server'

import { PrismaClient } from '@prisma/client'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { revalidatePath } from 'next/cache'

const globalForPrisma = global as unknown as { prisma: PrismaClient }
const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// --- 1. AI GENERATION (Updated for Dual Output) ---
export async function generateImpression(findings: string) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error("API Key missing")

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    // We ask for JSON specifically to separate the two sections easily
    const prompt = `
      You are an expert radiologist. Analyze the findings below.
      
      Task 1: Write a "Clinical Impression" using standard professional medical terminology.
      Task 2: Write a "Patient Impression" explaining the results simply (5th-grade reading level) for the patient.

      Return the result strictly as a raw JSON object with no markdown formatting. Format:
      {
        "clinical": "The professional medical impression...",
        "patient": "The simplified explanation..."
      }

      FINDINGS:
      ${findings}
    `

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    
    // Clean up if the AI wraps it in ```json ... ```
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim()
    
    return JSON.parse(cleanedText)

  } catch (error: any) {
    console.error("AI Error:", error.message)
    // Fallback if AI fails to parse JSON
    return { 
      clinical: "Error generating report. Please try again.", 
      patient: "Error generating report." 
    }
  }
}

// --- 2. REPORT MANAGEMENT (Updated to save Patient Impression) ---
export async function saveReport(data: { 
  indication: string, 
  findings: string, 
  impression: string,
  patientImpression: string // <-- NEW
}) {
  await prisma.report.create({
    data: {
      indication: data.indication,
      findings: data.findings,
      impression: data.impression,
      patientImpression: data.patientImpression, // <-- SAVE IT
      status: 'Signed',
      accessionId: `RAD-${Math.floor(Math.random() * 10000)}`,
      patientName: "Anonymous Patient",
      examType: "General Exam"
    }
  })
  revalidatePath('/history')
}

// ... (Keep getReports, getShortcuts, etc. exactly the same as before) ...
export async function getReports() { return await prisma.report.findMany({ orderBy: { createdAt: 'desc' } }) }
export async function getShortcuts() { return await prisma.shortcut.findMany({ orderBy: { trigger: 'asc' } }) }
export async function createShortcut(trigger: string, expansion: string, type: string) { try { await prisma.shortcut.create({ data: { trigger, expansion, type } }); revalidatePath('/shortcuts'); return { success: true } } catch (e) { return { success: false, error: "Trigger already exists" } } }
export async function deleteShortcut(id: number) { await prisma.shortcut.delete({ where: { id } }); revalidatePath('/shortcuts') }
export async function updateShortcut(id: number, data: { trigger: string, expansion: string, type: string }) { await prisma.shortcut.update({ where: { id }, data }); revalidatePath('/shortcuts') }
export async function getTemplates() { return await prisma.template.findMany({ orderBy: { name: 'asc' } }) }
export async function createTemplate(name: string, content: string) { await prisma.template.create({ data: { name, content } }); revalidatePath('/templates') }
export async function deleteTemplate(id: number) { await prisma.template.delete({ where: { id } }); revalidatePath('/templates') }
export async function resetSystem() { await prisma.report.deleteMany({}); await prisma.shortcut.deleteMany({}); await prisma.template.deleteMany({}); revalidatePath('/report'); revalidatePath('/history'); revalidatePath('/shortcuts'); revalidatePath('/templates'); return { success: true } }