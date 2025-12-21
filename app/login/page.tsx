'use client'

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    })

    if (result?.error) {
      setError('Invalid credentials.')
      setIsLoading(false)
    } else {
      // Login successful. Now check the role.
      const session = await getSession()
      const role = session?.user?.role

      if (role === 'SUPER_ADMIN') {
         // Takes you to the Company Overview
        router.push('/admin')
      } else if (role === 'ADMIN') {
         // Takes them to their Hospital Portal
        router.push('/admin') 
      } else {
         // Takes doctors to the workstation
        router.push('/report')
      }
      
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f1115] p-6 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[120px]" />
      <div className="w-full max-w-md bg-[#161b22] border border-white/10 p-8 rounded-2xl shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-emerald-600 rounded-lg mx-auto flex items-center justify-center font-bold text-white text-xl mb-4 shadow-lg shadow-emerald-900/20">R</div>
          <h1 className="text-2xl font-bold text-white">RadMax Systems</h1>
          <p className="text-slate-500 text-sm mt-2">Authorized Personnel Only</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs text-center">{error}</div>}
          
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Email ID</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:border-emerald-500/50 outline-none" placeholder="user@hospital.com" required />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:border-emerald-500/50 outline-none" placeholder="••••••••" required />
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 rounded-lg shadow-lg mt-4 transition-all">
            {isLoading ? 'Verifying...' : 'Authenticate'}
          </button>
        </form>
      </div>
    </div>
  )
}