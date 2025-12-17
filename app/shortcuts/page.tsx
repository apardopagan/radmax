'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { getShortcuts, createShortcut, updateShortcut, deleteShortcut } from '../actions'

export default function ShortcutsPage() {
  const [macros, setMacros] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentMacro, setCurrentMacro] = useState<any>({})

  // 1. FETCH DATA FROM DB
  useEffect(() => {
    loadShortcuts()
  }, [])

  const loadShortcuts = async () => {
    try {
      const data = await getShortcuts()
      setMacros(data)
    } catch (e) {
      console.error("Failed to load shortcuts")
    }
  }

  // 2. SAVE (CREATE / UPDATE)
  const handleSave = async () => {
    if (!currentMacro.trigger || !currentMacro.expansion) return

    if (currentMacro.id) {
      // Update
      await updateShortcut(currentMacro.id, {
        trigger: currentMacro.trigger,
        expansion: currentMacro.expansion,
        type: currentMacro.type
      })
    } else {
      // Create
      await createShortcut(currentMacro.trigger, currentMacro.expansion, currentMacro.type)
    }
    
    await loadShortcuts() // Refresh list
    setIsModalOpen(false)
  }

  // 3. DELETE
  const handleDelete = async () => {
    if (currentMacro.id) {
      await deleteShortcut(currentMacro.id)
      await loadShortcuts() // Refresh list
      setIsModalOpen(false)
    }
  }

  const handleOpenNew = () => {
    setCurrentMacro({ type: 'Personal', trigger: '', expansion: '' })
    setIsModalOpen(true)
  }

  const handleOpenEdit = (macro: any) => {
    setCurrentMacro(macro)
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans">
      
      {/* HEADER (With Working Links) */}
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
                <Link href="/templates" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Templates</Link>
                <div className="relative h-full flex items-center px-1 text-emerald-400 cursor-pointer">
                  Shortcuts
                  <div className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-t-full shadow-[0_-2px_6px_rgba(16,185,129,0.5)]"></div>
                </div>
                <Link href="/settings" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Settings</Link>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-5xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Macro Configuration</h1>
            <p className="text-slate-400 text-sm">Manage voice commands and text expansion shortcuts.</p>
          </div>
          <button onClick={handleOpenNew} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-emerald-900/20 flex items-center gap-2">
            <span>+ New Shortcut</span>
          </button>
        </div>

        <div className="bg-[#161b22] border border-white/10 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-400 font-medium border-b border-white/10">
              <tr>
                <th className="px-6 py-4 w-32">Trigger</th>
                <th className="px-6 py-4">Expansion Text</th>
                <th className="px-6 py-4 w-32">Type</th>
                <th className="px-6 py-4 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {macros.length === 0 ? (
                <tr>
                   <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No shortcuts found. Create one!</td>
                </tr>
              ) : macros.map((macro) => (
                <tr key={macro.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 font-mono text-emerald-400">/{macro.trigger}</td>
                  <td className="px-6 py-4 text-slate-300 truncate max-w-md">{macro.expansion}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs border ${
                      macro.type === 'System' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                      macro.type === 'Hospital' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 
                      'bg-slate-700/50 text-slate-400 border-slate-600'
                    }`}>{macro.type}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleOpenEdit(macro)} className="text-slate-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100 font-medium">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#161b22] border border-white/10 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <h3 className="text-lg font-semibold text-white">{currentMacro.id ? 'Edit Shortcut' : 'Create New Shortcut'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Trigger</label>
                <div className="relative"><span className="absolute left-3 top-2.5 text-slate-500">/</span><input type="text" value={currentMacro.trigger} onChange={(e) => setCurrentMacro({...currentMacro, trigger: e.target.value})} className="w-full bg-[#0d1117] border border-white/10 rounded-lg py-2 pl-6 pr-4 text-slate-200 focus:outline-none focus:border-emerald-500/50" placeholder="e.g. norm" /></div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Expansion</label>
                <textarea value={currentMacro.expansion} onChange={(e) => setCurrentMacro({...currentMacro, expansion: e.target.value})} className="w-full bg-[#0d1117] border border-white/10 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500/50 min-h-[100px]" placeholder="Text..." />
              </div>
              <div>
                 <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Type</label>
                 <select value={currentMacro.type} onChange={(e) => setCurrentMacro({...currentMacro, type: e.target.value})} className="w-full bg-[#0d1117] border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none"><option value="Personal">Personal</option><option value="Hospital">Hospital</option></select>
              </div>
            </div>
            <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
              {currentMacro.id ? <button onClick={handleDelete} className="text-red-400 hover:text-red-300 text-sm font-medium px-3 py-2 rounded hover:bg-red-500/10">Delete</button> : <div></div>}
              <div className="flex gap-3">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/5">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-900/20">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}