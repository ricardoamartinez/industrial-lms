"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) setError("Invalid email or password")
      else router.push("/app")
    } catch { setError("An error occurred") }
    finally { setIsLoading(false) }
  }

  const inputClass = "w-full px-3 py-2.5 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm relative z-10">
        <div className="rounded-lg border border-zinc-900 bg-black p-6">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-6">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-sky-500 to-indigo-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
              </svg>
            </div>
            <span className="text-[15px] font-semibold text-zinc-100">Industrial LMS</span>
          </div>

          <h1 className="text-lg font-semibold text-zinc-100 mb-1">Sign in</h1>
          <p className="text-[12px] text-zinc-500 mb-5">Enter your credentials to continue</p>

          {error && (
            <div className="mb-4 p-2.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-[12px]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputClass} placeholder="you@company.com" />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className={inputClass} placeholder="••••••••" />
            </div>

            <button type="submit" disabled={isLoading} className="w-full py-2.5 text-[13px] font-medium bg-sky-600 text-white rounded-md hover:bg-sky-500 active:bg-sky-700 disabled:opacity-50 transition-colors duration-75">
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-zinc-500 text-[12px]">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-sky-400 hover:text-sky-300 transition-colors duration-75">Sign up</Link>
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-zinc-900">
            <div className="text-[10px] text-zinc-600 uppercase tracking-wider font-medium mb-2">Demo Account</div>
            <div className="p-2.5 rounded-md bg-zinc-950 border border-zinc-900">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="text-zinc-500">Email:</span>
                <code className="text-sky-400 font-mono">admin@industrial-mfg.com</code>
              </div>
              <div className="flex items-center gap-2 text-[12px] mt-1">
                <span className="text-zinc-500">Password:</span>
                <code className="text-sky-400 font-mono">demo123</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
