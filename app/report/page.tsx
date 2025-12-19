'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { generateImpression, getTemplates, saveReport } from '../actions' 

export default function RadMaxWorkstation() {
  const [indication, setIndication] = useState('')
  const [findings, setFindings] = useState('')
  
  // Two states for the two impressions
  const [clinicalImpression, setClinicalImpression] = useState('')
  const [patientImpression, setPatientImpression] = useState('')
  
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  const [templates, setTemplates] = useState<any[]>([])
  const templatesRef = useRef<any[]>([])

  useEffect(() => {
    getTemplates().then((data) => {
      setTemplates(data)
      templatesRef.current = data
    }).catch(console.error)
  }, [])

  // --- VOICE LOGIC ---
  const startListening = () => {
    if (typeof window !== 'undefined' && !('webkitSpeechRecognition' in window)) {
      alert("Browser not supported. Please use Chrome.")
      return
    }
    const recognition = new (window as any).webkitSpeechRecognition()
    recognition.continuous = false; recognition.interimResults = false; recognition.lang = 'en-US'
    setIsListening(true)

    recognition.onresult = (event: any) => {
      let transcript = event.results[0][0].transcript
      if (templatesRef.current.length > 0) {
        templatesRef.current.forEach(t => {
          const regex = new RegExp(`\\b${t.name}\\b`, 'gi')
          if (regex.test(transcript)) transcript = transcript.replace(regex, t.content)
        })
      }
      setFindings(prev => prev ? prev + ' ' + transcript : transcript)
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognition.start()
  }

  // --- GENERATE BOTH IMPRESSIONS ---
  const handleGenerate = async () => {
    if (!findings.trim()) return
    setIsLoading(true)
    setClinicalImpression('')
    setPatientImpression('')
    
    try {
      const result = await generateImpression(findings)
      setClinicalImpression(result.clinical)
      setPatientImpression(result.patient)
    } catch (error) {
      setClinicalImpression("System Error: Could not generate report.")
    } finally {
      setIsLoading(false)
    }
  }

  // --- SAVE BOTH ---
  const handleSignAndSave = async () => {
    if (!clinicalImpression) return
    await saveReport({
        indication: indication || "Not provided",
        findings: findings,
        impression: clinicalImpression,
        patientImpression: patientImpression
    })
    alert("Report Signed & Saved.")
    setIndication(''); setFindings(''); setClinicalImpression(''); setPatientImpression('')
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans">
      
      {/* HEADER */}
      <header className="border-b border-white/5 bg-[#0f1115] sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/20">R</div>
                <span className="font-semibold text-white tracking-wide text-lg">RadMax</span>
             </div>
             <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400 h-16">
                <div className="relative h-full flex items-center px-1 text-emerald-400 cursor-pointer">
                  Report
                  <div className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-t-full shadow-[0_-2px_6px_rgba(16,185,129,0.5)]"></div>
                </div>
                <Link href="/history" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">History</Link>
                <Link href="/templates" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Templates</Link>
                <Link href="/shortcuts" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Shortcuts</Link>
                <Link href="/settings" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Settings</Link>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      {/* WORKSPACE */}
      <main className="max-w-[1600px] mx-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-12 h-[calc(100vh-4rem)]">
        
        {/* LEFT COLUMN: INPUT */}
        <div className="flex flex-col justify-center max-w-2xl w-full mx-auto gap-4">
          <div>
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1">Indication</label>
            <input 
                value={indication}
                onChange={(e) => setIndication(e.target.value)}
                placeholder="e.g. Cough, Rule out pneumonia..."
                className="w-full bg-[#161b22] border border-white/10 rounded-lg px-4 py-3 text-sm text-slate-200 focus:outline-none mt-1"
            />
          </div>

          <div className="flex items-center justify-between px-1">
             <h2 className="text-sm font-medium text-slate-400">Findings</h2>
             {templates.length > 0 && (
               <select 
                 onChange={(e) => setFindings(prev => prev ? prev + '\n' + e.target.value : e.target.value)}
                 className="bg-transparent text-xs text-emerald-500 cursor-pointer focus:outline-none text-right"
               >
                 <option value="">+ Insert Template</option>
                 {templates.map(t => <option key={t.id} value={t.content}>{t.name}</option>)}
               </select>
             )}
          </div>

          <div className="relative group flex-1">
            <textarea
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              placeholder="Load a template or start dictating..."
              className="w-full h-full bg-[#161b22] border border-white/10 rounded-xl p-6 text-lg text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-all resize-none shadow-xl"
            />
            <button onClick={startListening} className={`absolute top-4 right-4 p-2 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse ring-1 ring-red-500' : 'bg-white/5 text-slate-400 hover:bg-emerald-500 hover:text-white'}`}>
              {isListening ? <div className="w-5 h-5 bg-red-500 rounded-full animate-ping" /> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>}
            </button>
          </div>

          <button onClick={handleGenerate} disabled={isLoading || !findings.trim()} className="w-full bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-white font-semibold py-3.5 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2">
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analysing Findings...</span>
              </>
            ) : (
              <span>Generate Impression</span>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: OUTPUT (Stacked) */}
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden flex flex-col h-full max-h-[800px] my-auto">
            <div className="bg-[#161b22] px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-300">Generated Report</h3>
            </div>

            <div className="flex-1 p-8 overflow-y-auto bg-[#0d1117] scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {isLoading ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
                     <div className="w-10 h-10 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin" />
                     <p className="text-slate-500 text-sm">Generating dual reports...</p>
                  </div>
                ) : clinicalImpression ? (
                  <div className="space-y-8 animate-in fade-in duration-300">
                     
                     {/* 1. Clinical Section */}
                     <div className="prose prose-invert prose-sm max-w-none">
                        <div className="font-mono text-emerald-400 mb-2 text-xs uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Clinical Impression
                        </div>
                        <div className="whitespace-pre-wrap text-slate-200 leading-relaxed text-base font-medium pl-4 border-l-2 border-emerald-500/20">
                            {clinicalImpression}
                        </div>
                     </div>

                     {/* Divider */}
                     <div className="h-px bg-white/10 w-full"></div>

                     {/* 2. Patient Section */}
                     <div className="prose prose-invert prose-sm max-w-none">
                        <div className="font-mono text-blue-400 mb-2 text-xs uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Patient Summary
                        </div>
                        <div className="whitespace-pre-wrap text-slate-300 leading-relaxed text-base pl-4 border-l-2 border-blue-500/20">
                            {patientImpression}
                        </div>
                        <div className="mt-2 ml-4 text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                            * Simplified for patient clarity
                        </div>
                     </div>

                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600">
                    <p>Enter findings to generate report</p>
                  </div>
                )}
            </div>

            {/* Footer */}
            {clinicalImpression && (
                <div className="p-4 bg-[#161b22] border-t border-white/10 flex justify-end">
                    <button onClick={handleSignAndSave} className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-6 py-2.5 rounded transition-colors shadow-lg shadow-emerald-900/20">
                      Sign & Save Report
                    </button>
                </div>
            )}
        </div>
      </main>
    </div>
  )
}