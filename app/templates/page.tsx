'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createTemplate, getTemplates, deleteTemplate, toggleFavorite } from '../actions'

const MODALITIES = ["X-Ray", "CT Scan", "MRI", "Ultrasound", "Mammogram", "Nuclear Med", "Fluoroscopy"]

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<any[]>([])
  
  // Form State
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [modality, setModality] = useState(MODALITIES[0])
  const [isNormal, setIsNormal] = useState('true')
  
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    const data = await getTemplates()
    setTemplates(data)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const isNormalBool = isNormal === 'true'
    await createTemplate(name, content, modality, isNormalBool)
    setName(''); setContent(''); setIsLoading(false)
    loadTemplates()
  }

  const handleDelete = async (id: number) => {
    if (confirm("Delete this template?")) {
      await deleteTemplate(id)
      loadTemplates()
    }
  }

  const handleHeart = async (id: number, current: boolean) => {
    await toggleFavorite(id, !current)
    loadTemplates()
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans">
      
      {/* HEADER */}
      <header className="border-b border-white/5 bg-[#0f1115] sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
             <div className="flex items-center gap-2">
                <Link href="/" className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/20">R</Link>
                <span className="font-semibold text-white tracking-wide text-lg">RadMax</span>
             </div>
             <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400 h-16">
                <Link href="/report" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Report</Link>
                <Link href="/history" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">History</Link>
                <div className="relative h-full flex items-center px-1 text-emerald-400 cursor-pointer">
                  Templates
                  <div className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-t-full shadow-[0_-2px_6px_rgba(16,185,129,0.5)]"></div>
                </div>
                <Link href="/shortcuts" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Shortcuts</Link>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CREATE FORM */}
        <div className="lg:col-span-1">
            <div className="bg-[#161b22] border border-white/10 rounded-xl p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-emerald-500 rounded-full"></span>
                    New Template
                </h2>
                
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Modality</label>
                            <select value={modality} onChange={(e) => setModality(e.target.value)} className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50">
                                {MODALITIES.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Result Type</label>
                            <select value={isNormal} onChange={(e) => setIsNormal(e.target.value)} className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50">
                                <option value="true">Normal</option>
                                <option value="false">Abnormal</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Template Name</label>
                        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Normal Chest AP" className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50" required />
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Content Macro</label>
                        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="The lungs are [clear]. The heart is [normal]." className="w-full h-40 bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 resize-none" required />
                        <p className="text-[10px] text-slate-500 mt-2 text-right">Use <strong>[ ]</strong> to create variable fields.</p>
                    </div>

                    <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg shadow-lg shadow-emerald-900/20 transition-all">{isLoading ? 'Saving...' : 'Create Template'}</button>
                </form>
            </div>
        </div>

        {/* RIGHT COLUMN: TEMPLATE LIST */}
        <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-white mb-6">Library ({templates.length})</h2>

            {templates.length === 0 ? (
                <div className="text-center py-12 border border-white/5 rounded-xl bg-white/[0.02]"><p className="text-slate-500 text-sm">No templates found.</p></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {templates.map(t => (
                        <div key={t.id} className="bg-[#161b22] border border-white/10 rounded-xl p-5 hover:border-emerald-500/30 transition-all group relative">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex gap-2">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-slate-400 border border-white/5 uppercase">{t.modality}</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${t.isNormal ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>{t.isNormal ? 'Normal' : 'Abnormal'}</span>
                                </div>
                                <button onClick={() => handleHeart(t.id, t.isFavorite)} className={`text-lg transition-colors ${t.isFavorite ? 'text-red-500' : 'text-slate-700 hover:text-red-500'}`}>♥</button>
                            </div>
                            <h3 className="font-medium text-white mb-2">{t.name}</h3>
                            <p className="text-sm text-slate-400 line-clamp-3 mb-4">{t.content}</p>
                            <div className="flex justify-end pt-3 border-t border-white/5">
                                <button onClick={() => handleDelete(t.id)} className="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </main>
    </div>
  )
}