'use client'

import Link from 'next/link'

export default function SettingsPage() {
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
                <Link href="/templates" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Templates</Link>
                <Link href="/shortcuts" className="h-full flex items-center px-1 hover:text-white transition-colors border-b-[3px] border-transparent hover:border-white/10">Shortcuts</Link>
                <div className="relative h-full flex items-center px-1 text-emerald-400 cursor-pointer">
                  Settings
                  <div className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-t-full shadow-[0_-2px_6px_rgba(16,185,129,0.5)]"></div>
                </div>
             </nav>
          </div>
          <button className="text-sm text-slate-400 hover:text-white flex items-center gap-2">Logout</button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-8">
        <h1 className="text-2xl font-semibold text-white mb-8">System Settings</h1>

        <div className="space-y-8">
          
          {/* Account Section */}
          <section className="bg-[#161b22] border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-medium text-white mb-4">Account Profile</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                <input defaultValue="Dr. Alexander Fleming" className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-emerald-500/50" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                <input defaultValue="alex.fleming@radmax.health" className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-emerald-500/50" />
              </div>
            </div>
          </section>

          {/* Preferences */}
          <section className="bg-[#161b22] border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-medium text-white mb-4">Workstation Preferences</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <div>
                  <div className="text-slate-200 font-medium">Dark Mode</div>
                  <div className="text-slate-500 text-sm">Optimize interface for low-light reading rooms.</div>
                </div>
                <div className="w-10 h-6 bg-emerald-600 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
              </div>
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <div>
                  <div className="text-slate-200 font-medium">Auto-Save Reports</div>
                  <div className="text-slate-500 text-sm">Automatically save drafts every 30 seconds.</div>
                </div>
                <div className="w-10 h-6 bg-emerald-600 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-200 font-medium">Voice Feedback</div>
                  <div className="text-slate-500 text-sm">Play a sound when dictation starts/stops.</div>
                </div>
                <div className="w-10 h-6 bg-[#2d333b] rounded-full relative cursor-pointer"><div className="absolute left-1 top-1 w-4 h-4 bg-slate-500 rounded-full"></div></div>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="border border-red-900/30 bg-red-900/5 rounded-xl p-6">
            <h2 className="text-lg font-medium text-red-400 mb-2">Danger Zone</h2>
            <p className="text-slate-500 text-sm mb-4">Irreversible actions regarding your account data.</p>
            <button className="text-red-400 hover:text-red-300 text-sm font-medium border border-red-900/50 hover:bg-red-900/20 px-4 py-2 rounded-lg transition-colors">
              Reset All Shortcuts
            </button>
          </section>

        </div>
      </main>
    </div>
  )
}