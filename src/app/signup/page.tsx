"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyId: "",
    newCompanyName: "",
    createNewCompany: false,
    accountType: "LEARNER" as "LEARNER" | "EXPERT",
    department: "",
    jobTitle: ""
  })
  const [companies, setCompanies] = useState([])
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch("/api/companies")
      .then(res => res.json())
      .then(data => setCompanies(data))
      .catch(err => console.error("Failed to fetch companies:", err))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({
        ...prev,
        [name]: checked,
        companyId: checked ? "" : prev.companyId
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (!formData.createNewCompany && !formData.companyId) {
      setError("Please select a company or create a new one")
      setIsLoading(false)
      return
    }

    if (formData.createNewCompany && !formData.newCompanyName) {
      setError("Please enter a company name")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          companyId: formData.createNewCompany ? null : formData.companyId,
          newCompanyName: formData.createNewCompany ? formData.newCompanyName : null,
          accountType: formData.accountType,
          department: formData.department || null,
          jobTitle: formData.jobTitle || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to create account")
      } else {
        router.push("/login?message=Account created successfully")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass = "w-full px-3 py-2.5 text-[13px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-75"

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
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

          <h1 className="text-lg font-semibold text-zinc-100 mb-1">Create account</h1>
          <p className="text-[12px] text-zinc-500 mb-5">Join your team on Industrial LMS</p>

          {error && (
            <div className="mb-4 p-2.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-[12px]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Account Type Selection */}
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-2">I want to...</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, accountType: "LEARNER" }))}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    formData.accountType === "LEARNER"
                      ? "border-sky-500 bg-sky-500/10"
                      : "border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg mb-2 flex items-center justify-center ${
                    formData.accountType === "LEARNER" ? "bg-sky-500/20" : "bg-zinc-800"
                  }`}>
                    <svg className={`w-4 h-4 ${formData.accountType === "LEARNER" ? "text-sky-400" : "text-zinc-500"}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                    </svg>
                  </div>
                  <div className={`text-[13px] font-medium ${formData.accountType === "LEARNER" ? "text-sky-300" : "text-zinc-300"}`}>
                    Learn
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    Take courses & earn certifications
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, accountType: "EXPERT" }))}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    formData.accountType === "EXPERT"
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg mb-2 flex items-center justify-center ${
                    formData.accountType === "EXPERT" ? "bg-emerald-500/20" : "bg-zinc-800"
                  }`}>
                    <svg className={`w-4 h-4 ${formData.accountType === "EXPERT" ? "text-emerald-400" : "text-zinc-500"}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                  <div className={`text-[13px] font-medium ${formData.accountType === "EXPERT" ? "text-emerald-300" : "text-zinc-300"}`}>
                    Teach
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    Create courses & share knowledge
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Full Name</label>
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="you@company.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Password</label>
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Confirm</label>
                <input
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Optional profile info for experts */}
            {formData.accountType === "EXPERT" && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Department</label>
                  <input
                    name="department"
                    type="text"
                    value={formData.department}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g., Engineering"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Job Title</label>
                  <input
                    name="jobTitle"
                    type="text"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g., Sr. Engineer"
                  />
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-zinc-900 space-y-3">
              <div className="flex items-center">
                <input
                  id="createNewCompany"
                  name="createNewCompany"
                  type="checkbox"
                  checked={formData.createNewCompany}
                  onChange={handleChange}
                  className="h-3.5 w-3.5 text-sky-500 focus:ring-sky-500 border-zinc-700 rounded bg-black"
                />
                <label htmlFor="createNewCompany" className="ml-2 text-[12px] text-zinc-400">
                  Create a new company
                </label>
              </div>

              {formData.createNewCompany ? (
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Company Name</label>
                  <input
                    name="newCompanyName"
                    type="text"
                    value={formData.newCompanyName}
                    onChange={handleChange}
                    required={formData.createNewCompany}
                    className={inputClass}
                    placeholder="Your company name"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wide mb-1">Company</label>
                  <select
                    name="companyId"
                    value={formData.companyId}
                    onChange={handleChange}
                    required={!formData.createNewCompany}
                    className={inputClass}
                  >
                    <option value="">Select company...</option>
                    {companies.map((company: { id: string; name: string }) => (
                      <option key={company.id} value={company.id}>{company.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-2.5 text-[13px] font-medium text-white rounded-md disabled:opacity-50 transition-colors duration-75 ${
                formData.accountType === "EXPERT"
                  ? "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700"
                  : "bg-sky-600 hover:bg-sky-500 active:bg-sky-700"
              }`}
            >
              {isLoading ? "Creating account..." : `Create ${formData.accountType === "EXPERT" ? "Expert" : "Learner"} account`}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-zinc-500 text-[12px]">
              Already have an account?{" "}
              <Link href="/login" className="text-sky-400 hover:text-sky-300 transition-colors duration-75">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
