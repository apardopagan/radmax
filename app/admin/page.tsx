'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createUser, getCompanyUsers } from '../actions'

export default function AdminPage() {
  const [message, setMessage] = useState('')
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    // Load the staff list on mount
    getCompanyUsers().then(setUsers)
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setMessage('Processing...')
    
    const formData = new FormData(e.currentTarget)
    const result = await createUser(formData)

    if (result.success) {
      setMessage('✅ User created successfully!')
      ;(e.target as HTMLFormElement).reset()
      // Refresh list
      getCompanyUsers().then(setUsers)
    } else {
      setMessage(`❌ Error: ${result.error}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Organization Management</h1>
            <p className="text-sm text-slate-500">Manage access for your facility</p>
          </div>
          <Link href="/report" className="text-sm text-emerald-400 hover:underline">← Back to Workstation</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Create User Form */}
          <div className="lg:col-span-1 bg-[#161b22] border border-white/10 rounded-xl p-6 h-fit">
            <h2 className="text-lg font-bold text-white mb-4">Add Staff Member</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <input name="name" className="w-full bg-[#0d1117] border border-white/10 rounded px-4 py-2 text-sm" placeholder="Full Name" required />
              <input name="email" type="email" className="w-full bg-[#0d1117] border border-white/10 rounded px-4 py-2 text-sm" placeholder="Email Address" required />
              <input name="password" type="password" className="w-full bg-[#0d1117] border border-white/10 rounded px-4 py-2 text-sm" placeholder="Temporary Password" required />
              
              <select name="role" className="w-full bg-[#0d1117] border border-white/10 rounded px-4 py-2 text-sm text-slate-300">
                <option value="DOCTOR">Doctor (Standard Access)</option>
                <option value="ADMIN">Admin (Can manage users)</option>
              </select>
              
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded transition-colors">
                Create Account
              </button>
            </form>
            {message && <div className="mt-4 text-center text-xs font-mono p-2 bg-slate-800 rounded">{message}</div>}
          </div>

          {/* RIGHT: Staff List */}
          <div className="lg:col-span-2">
            <div className="bg-[#161b22] border border-white/10 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-white/10 bg-[#0d1117]">
                <h3 className="font-bold text-slate-300">Staff Directory</h3>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase bg-white/5 text-slate-400">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-medium text-white">{u.name}</td>
                      <td className="p-4 text-slate-400">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={3} className="p-8 text-center text-slate-500">No staff found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}