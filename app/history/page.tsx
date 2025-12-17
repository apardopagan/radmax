'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { getReports } from '../actions'

export default function HistoryPage() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    getReports().then(setReports).catch(console.error)
  }, [])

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

      <main className="max-w-6xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Report History</h1>
            <p className="text-slate-400 text-sm">View and manage past radiology reports.</p>
          </div>
        </div>

        <div className="bg-[#161b22] border border-white/10 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-400 font-medium border-b border-white/10">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Indication</th>
                <th className="px-6 py-4">Impression (Preview)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reports.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No reports found. Generate one!</td></tr>
              ) : reports.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 font-mono text-emerald-400">{r.accessionId}</td>
                  <td className="px-6 py-4 text-slate-200">{r.indication}</td>
                  <td className="px-6 py-4 text-slate-400 truncate max-w-xs">{r.impression.substring(0, 50)}...</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Signed</span>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}