import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 selection:bg-emerald-500/30 flex flex-col">
      
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-[#0f1115]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/20">
              M
            </div>
            <span className="font-bold text-lg tracking-tight text-white">RadMax Systems</span>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/report" 
              className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all border border-white/5"
            >
              Launch Platform
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 pt-20 pb-12 relative flex flex-col justify-center">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[500px] bg-blue-500/5 rounded-full blur-[100px] -z-10 pointer-events-none" />

        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            MULTI-SPECIALTY READY
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-8 leading-[1.1]">
            The intelligent OS for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
              modern healthcare.
            </span>
          </h1>
          
          <p className="text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed">
            Automate clinical documentation for Radiology, Behavioral Health, and Primary Care. Empower your clinicians with Advanced AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-20">
            <Link 
              href="/report" 
              className="h-12 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center transition-all shadow-xl shadow-emerald-900/20 hover:scale-105"
            >
              Launch Workstation
            </Link>
            <Link 
              href="/login" 
              className="h-12 px-8 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-white/10 text-white font-medium flex items-center justify-center transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* --- FEATURE HIGHLIGHTS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/5 pt-12">
          
          {/* Feature 1 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h3 className="text-white font-bold mb-2">Advanced AI</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              From MRI findings to Behavioral Therapy notes, our AI adapts to your specific medical specialty instantly.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h3 className="text-white font-bold mb-2">HIPAA Secure</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Enterprise-grade isolation ensures that Behavioral Health data remains strictly confidential and siloed.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            </div>
            <h3 className="text-white font-bold mb-2">Voice Dictation</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Clinicians can dictate patient encounters directly into templates, saving hours of typing per week.
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}