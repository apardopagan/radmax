'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { getReports } from '../actions'

export default function HistoryPage() {
  const [reports, setReports] = useState<any[]>([])
  const [selectedReport, setSelectedReport] = useState<any>(null) // For the modal

  useEffect(() => {
    getReports().then(setReports).catch(console.error)
  }, [])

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
                <Link href="/report" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Report</Link>
                <div className="relative h-full flex items-center px-1 text-emerald-400 cursor-pointer">
                  History
                  <div className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-t-full shadow-[0_-2px_6px_rgba(16,185,129,0.5)]"></div>
                </div>
                <Link href="/templates" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Templates</Link>
                <Link href="/shortcuts" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Shortcuts</Link>
                <Link href="/settings" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Settings</Link>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Report Archive</h1>
            <p className="text-slate-400 text-sm">Review signed clinical and patient-friendly reports.</p>
          </div>
        </div>

        <div className="bg-[#161b22] border border-white/10 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-400 font-medium border-b border-white/10">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Indication</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reports.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No reports found.</td></tr>
              ) : reports.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 font-mono text-emerald-400">{r.accessionId}</td>
                  <td className="px-6 py-4 text-slate-200">{r.indication}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Signed</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedReport(r)}
                      className="text-slate-400 hover:text-white text-xs font-medium border border-white/10 hover:border-white/30 px-3 py-1.5 rounded bg-white/[0.02] transition-all"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* VIEW REPORT MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#161b22] border border-white/10 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div>
                <h3 className="text-lg font-semibold text-white">Report Details</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedReport.accessionId} • {new Date(selectedReport.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedReport(null)} className="text-slate-400 hover:text-white transition-colors">
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto space-y-8 bg-[#0d1117]">
              
              {/* Indication & Findings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                   <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Indication</h4>
                   <p className="text-sm text-slate-300 bg-white/5 p-3 rounded-lg border border-white/5">{selectedReport.indication}</p>
                </div>
                <div>
                   <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Findings</h4>
                   <p className="text-sm text-slate-300 bg-white/5 p-3 rounded-lg border border-white/5 max-h-32 overflow-y-auto whitespace-pre-wrap">{selectedReport.findings}</p>
                </div>
              </div>

              {/* Clinical Impression */}
              <div>
                 <div className="font-mono text-emerald-400 mb-2 text-xs uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Clinical Impression
                 </div>
                 <div className="whitespace-pre-wrap text-slate-200 leading-relaxed text-base font-medium pl-4 border-l-2 border-emerald-500/20">
                    {selectedReport.impression}
                 </div>
              </div>

              {/* Patient Impression */}
              <div>
                 <div className="font-mono text-blue-400 mb-2 text-xs uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Patient Summary
                 </div>
                 <div className="whitespace-pre-wrap text-slate-300 leading-relaxed text-base pl-4 border-l-2 border-blue-500/20">
                    {selectedReport.patientImpression || "No patient summary available."}
                 </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex justify-end gap-3">
              <button 
                onClick={() => {navigator.clipboard.writeText(selectedReport.impression); alert("Clinical text copied!")}}
                className="text-xs font-medium text-slate-400 hover:text-white px-3 py-2 transition-colors"
              >
                Copy Clinical
              </button>
              <button 
                onClick={() => setSelectedReport(null)}
                className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}