'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { generateImpression, getTemplates, saveReport, toggleFavorite } from '../actions'

// --- CONFIGURATION ---
const SPECIALTIES = {
  "Radiology": ["X-Ray", "CT Scan", "MRI", "Ultrasound", "Mammogram", "Nuclear Med", "Fluoroscopy"],
  "Behavioral Health": ["Initial Intake", "Therapy Session", "Progress Note", "Psych Eval", "Discharge Summary"],
  "General Medicine": ["Annual Physical", "Sick Visit", "Follow-Up", "Consultation"]
}

type SpecialtyKeys = keyof typeof SPECIALTIES

export default function Workstation() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'ADMIN' || session?.user?.role === 'SUPER_ADMIN'
  
  // --- AUTO-DETECT SPECIALTY ---
  // We read the specialty directly from the user's session badge
  // @ts-ignore
  const userSpecialty = session?.user?.specialty as SpecialtyKeys || "Radiology"

  // --- STATE ---
  const [specialty, setSpecialty] = useState<SpecialtyKeys>("Radiology")
  
  // Sync state with session when it loads
  useEffect(() => {
    if (userSpecialty) setSpecialty(userSpecialty)
  }, [userSpecialty])

  const [indication, setIndication] = useState('')
  const [findings, setFindings] = useState('')
  const [clinicalImpression, setClinicalImpression] = useState('')
  const [patientImpression, setPatientImpression] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  // Dropdowns
  const [selectedType, setSelectedType] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('') 
  
  // Data
  const [templates, setTemplates] = useState<any[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { loadTemplates() }, [])

  const loadTemplates = async () => {
    const data = await getTemplates()
    setTemplates(data)
  }

  const filteredTemplates = templates.filter(t => {
    if (!selectedType || !selectedStatus) return false
    const isNormalBool = selectedStatus === "Normal"
    return t.modality === selectedType && t.isNormal === isNormalBool
  })

  const favoriteTemplates = templates.filter(t => t.isFavorite).slice(0, 9)

  // --- LOGIC ---
  const startListening = () => {
    if (typeof window !== 'undefined' && !('webkitSpeechRecognition' in window)) {
      alert("Browser not supported. Please use Chrome.")
      return
    }
    const recognition = new (window as any).webkitSpeechRecognition()
    recognition.continuous = false; recognition.interimResults = false; recognition.lang = 'en-US'
    setIsListening(true)
    recognition.onresult = (event: any) => {
      let transcript = event.results[0][0].transcript.trim()
      if (transcript.toLowerCase().includes("next field")) jumpToNextField()
      else setFindings(prev => prev ? prev + ' ' + transcript : transcript)
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognition.start()
  }

  const jumpToNextField = () => {
    if (!textareaRef.current) return
    const text = textareaRef.current.value
    const currentPos = textareaRef.current.selectionStart
    const nextBracket = text.indexOf('[', currentPos)
    const closingBracket = text.indexOf(']', nextBracket)
    if (nextBracket !== -1 && closingBracket !== -1) {
      textareaRef.current.focus()
      textareaRef.current.setSelectionRange(nextBracket, closingBracket + 1)
    } else {
      const firstBracket = text.indexOf('[')
      const firstClosing = text.indexOf(']')
      if (firstBracket !== -1) {
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(firstBracket, firstClosing + 1)
      }
    }
  }

  const handleGenerate = async () => {
    if (!findings.trim()) return
    setIsLoading(true)
    try {
      const result = await generateImpression(findings, specialty)
      setClinicalImpression(result.clinical)
      setPatientImpression(result.patient)
    } catch (e) { alert("Error generating") }
    setIsLoading(false)
  }

  const handleCopy = () => {
    const fullText = `HISTORY: ${indication}\n\nNOTES:\n${findings}\n\nPLAN/IMPRESSION:\n${clinicalImpression}`
    navigator.clipboard.writeText(fullText)
    alert("Copied!")
  }

  const handleNewReport = async () => {
    if (clinicalImpression) {
        await saveReport({ 
          indication, findings, impression: clinicalImpression, patientImpression, 
          examType: selectedType, patientName: "Anonymous" 
        })
    }
    setIndication(''); setFindings(''); setClinicalImpression(''); setPatientImpression('')
    setSelectedType(''); setSelectedStatus('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans flex flex-col">
      <header className="bg-[#161b22] border-b border-white/10 p-4 sticky top-0 z-50 shadow-xl">
        <div className="max-w-[1800px] mx-auto flex items-start justify-between gap-8">
            <div className="flex flex-col gap-4 flex-1">
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center font-bold text-white text-xs group-hover:bg-emerald-500 transition-colors">M</div>
                        <span className="font-bold text-white tracking-wide">RadMax Systems</span>
                    </Link>

                    {/* SPECIALTY BADGE (Read-Only) */}
                    <div className="h-6 w-px bg-white/10 mx-2"></div>
                    <div className="px-3 py-1 rounded bg-white/5 border border-white/10 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                       {specialty}
                    </div>

                    {isAdmin && (
                      <Link href="/admin" className="ml-4 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" /> Admin Console
                      </Link>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <select 
                        value={selectedType} 
                        onChange={(e) => { setSelectedType(e.target.value); setSelectedStatus(''); }}
                        className="bg-[#0d1117] border border-white/20 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none w-48"
                    >
                        <option value="">Select {specialty === 'Radiology' ? 'Scan' : 'Visit Type'}...</option>
                        {SPECIALTIES[specialty]?.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>

                    {selectedType && (
                        <select 
                            value={selectedStatus} 
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="bg-[#0d1117] border border-white/20 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none w-40 animate-in fade-in"
                        >
                            <option value="">Result...</option>
                            <option value="Normal">Standard/Normal</option>
                            <option value="Abnormal">Complex/Abnormal</option>
                        </select>
                    )}

                    {selectedStatus && (
                        <select 
                            onChange={(e) => setFindings(e.target.value)}
                            className="bg-emerald-900/20 border border-emerald-500/50 rounded px-3 py-2 text-sm text-emerald-400 focus:bg-emerald-900/40 outline-none w-64 animate-in fade-in cursor-pointer"
                        >
                            <option value="">↓ Load Template</option>
                            {filteredTemplates.map(t => <option key={t.id} value={t.content}>{t.name}</option>)}
                        </select>
                    )}
                    <Link href="/templates" className="ml-2 text-xs text-slate-500 hover:text-white underline">Edit Templates</Link>
                </div>
            </div>

            <div className="w-80 hidden lg:block">
                <div className="text-[10px] uppercase text-slate-500 font-bold mb-1 tracking-wider flex justify-between">
                    <span>Quick Favorites</span>
                    <Link href="/templates" className="hover:text-emerald-500">Manage</Link>
                </div>
                <div className="grid grid-cols-3 gap-1">
                    {Array.from({ length: 9 }).map((_, i) => {
                        const t = favoriteTemplates[i]
                        return t ? (
                            <button key={t.id} onClick={() => setFindings(t.content)} className="h-10 bg-[#21262d] hover:bg-emerald-600 hover:text-white border border-white/5 rounded text-[10px] font-medium truncate px-1" title={t.name}>{t.name}</button>
                        ) : <div key={i} className="h-10 bg-white/5 border border-white/5 rounded opacity-20"></div>
                    })}
                </div>
            </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1800px] mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        <div className="flex flex-col h-full gap-4">
            <input 
                value={indication}
                onChange={(e) => setIndication(e.target.value)}
                placeholder={specialty === 'Radiology' ? "Indication / Clinical History..." : "Patient History / Chief Complaint..."}
                className="bg-[#161b22] border border-white/10 rounded-lg px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50"
            />
            <div className="relative flex-1 group">
                <textarea
                    ref={textareaRef}
                    value={findings}
                    onChange={(e) => setFindings(e.target.value)}
                    placeholder={`Dictate ${specialty === 'Radiology' ? 'findings' : 'notes'} here... (Use [ ] for placeholders)`}
                    className="w-full h-full bg-[#161b22] border border-white/10 rounded-xl p-6 text-lg text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-all resize-none font-mono leading-relaxed shadow-inner"
                />
                <button onClick={startListening} className={`absolute bottom-4 right-4 p-4 rounded-full shadow-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}>
                    {isListening ? <div className="w-6 h-6 bg-white rounded-full animate-ping" /> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>}
                </button>
            </div>
        </div>

        <div className="flex flex-col h-full bg-[#161b22] border border-white/10 rounded-xl overflow-hidden relative shadow-lg">
            <div className="flex-1 p-8 overflow-y-auto space-y-8 scrollbar-thin scrollbar-thumb-white/10">
                {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center gap-4 opacity-50">
                        <div className="w-12 h-12 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin" />
                        
                        {/* --- DYNAMIC LOADING TEXT --- */}
                        <p className="text-sm text-slate-400">
                           {specialty === 'Behavioral Health' 
                              ? 'Generating Treatment Plan / Assessment...' 
                              : 'Generating Impression...'}
                        </p>

                    </div>
                ) : clinicalImpression ? (
                    <div className="animate-in fade-in duration-300">
                        <div className="mb-8">
                            <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                {specialty === 'Behavioral Health' ? 'Treatment Plan / Assessment' : 'Clinical Impression'}
                            </h3>
                            <p className="text-slate-200 whitespace-pre-wrap leading-relaxed border-l-2 border-emerald-500/20 pl-4">{clinicalImpression}</p>
                        </div>
                        <div className="h-px bg-white/5 w-full mb-8" />
                        <div>
                            <h3 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                {specialty === 'Behavioral Health' ? 'Client Summary' : 'Patient Instructions'}
                            </h3>
                            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed border-l-2 border-blue-500/20 pl-4">{patientImpression}</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                        <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <p>Generated Documentation will appear here</p>
                    </div>
                )}
            </div>
        </div>
      </main>

      <footer className="bg-[#0d1117] border-t border-white/10 p-4 sticky bottom-0 z-50">
         <div className="max-w-[1800px] mx-auto flex items-center justify-between">
            <div className="flex gap-4">
                <button onClick={handleGenerate} disabled={isLoading || !findings} className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-lg shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2">
                    {isLoading ? 'Processing...' : 'Generate Documentation'}
                </button>
                <button onClick={handleCopy} className="bg-[#21262d] hover:bg-white/10 text-white font-medium py-3 px-6 rounded-lg border border-white/10 transition-all flex items-center gap-2">Copy</button>
            </div>
            <button onClick={handleNewReport} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg shadow-blue-900/20 transition-all flex items-center gap-2">New Session</button>
         </div>
      </footer>
    </div>
  )
}