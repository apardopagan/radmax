'use client'

import Link from 'next/link'

export default function TemplatesPage() {
  const templates = [
    { id: 1, name: 'Normal Chest X-Ray', content: 'Lungs are clear. Heart size normal. No pneumothorax.' },
    { id: 2, name: 'CT Head Negative', content: 'No acute intracranial hemorrhage, mass effect, or infarct.' },
    { id: 3, name: 'Normal Abdomen US', content: 'Liver, gallbladder, pancreas, spleen, and kidneys are unremarkable.' },
    { id: 4, name: 'Rib Fracture', content: 'Acute fracture of the [RIGHT/LEFT] [NUMBER] rib. No pneumothorax.' },
    { id: 5, name: 'Pneumonia', content: 'Focal consolidation in the [LOBE]. Suspicious for pneumonia.' },
    { id: 6, name: 'Degenerative Spine', content: 'Multilevel degenerative disc disease and facet arthropathy.' },
  ]

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans">
      <header className="border-b border-white/5 bg-[#0f1115] sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/20">R</div>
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
                <Link href="/settings" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Settings</Link>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Report Templates</h1>
            <p className="text-slate-400 text-sm">Standardize reporting with pre-built clinical templates.</p>
          </div>
          <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-emerald-900/20">
            + Create Template
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((t) => (
            <div key={t.id} className="bg-[#161b22] border border-white/10 p-6 rounded-xl hover:border-emerald-500/50 transition-colors group cursor-pointer shadow-lg">
              <div className="flex items-center justify-between mb-4">
                 <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                 </div>
                 <span className="text-xs text-slate-500 font-mono">ID: {t.id}</span>
              </div>
              <h3 className="text-slate-200 font-semibold mb-2 group-hover:text-white">{t.name}</h3>
              <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">"{t.content}"</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}