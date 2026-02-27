import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import logo from '../assets/dialdesk-logo.png'

const Signup = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    client_name: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signup(formData)
    if (result.success) {
      navigate('/login')
    } else {
      setError(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4 py-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Left: Brand / Marketing panel */}
        <div className="hidden lg:flex flex-col text-slate-100 space-y-6">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/10 w-fit text-xs font-medium tracking-wide">
            <span className="mr-2 h-2 w-2 rounded-full bg-emerald-400" />
            Multi‑Tenant Lead OS
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Start your journey
            <span className="block text-emerald-400">to better lead management.</span>
          </h1>

          <p className="text-sm text-slate-300/80 max-w-md">
            Join thousands of teams managing leads across Facebook, Instagram and Google Ads.
            Get started in minutes with our unified platform.
          </p>

          <div className="grid grid-cols-3 gap-4 mt-4 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-slate-300">Setup</p>
              <p className="mt-1 text-lg font-semibold text-white">5 minutes</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-slate-300">Integrations</p>
              <p className="mt-1 text-lg font-semibold text-white">3 platforms</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-slate-300">Support</p>
              <p className="mt-1 text-lg font-semibold text-white">24/7 help</p>
            </div>
          </div>
        </div>

        {/* Right: Auth card */}
        <div className="w-full">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8">
            <div className="mb-6">
              <div className="flex items-center justify-center h-16 w-full rounded-lg bg-white p-1.5 shadow-xl mb-4">
                <img src={logo} alt="DialDesk" className="h-full w-full object-contain" />
              </div>
              <div>
                
                <p className="mt-1 text-xs text-slate-300">
                  Sign up to start managing leads, integrations and field mappings.
                </p>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/40 px-3 py-2 text-xs text-red-100">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="full_name"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Full Name
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    autoComplete="name"
                    required
                    className="block w-full rounded-lg border border-slate-600/60 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 shadow-sm focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/60 outline-none"
                    placeholder="John Doe"
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="block w-full rounded-lg border border-slate-600/60 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 shadow-sm focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/60 outline-none"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="client_name"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Company Name
                  </label>
                  <input
                    id="client_name"
                    name="client_name"
                    type="text"
                    required
                    className="block w-full rounded-lg border border-slate-600/60 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 shadow-sm focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/60 outline-none"
                    placeholder="Your Company"
                    value={formData.client_name}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-xs font-medium text-slate-200"
                    >
                      Password
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Minimum 6 characters
                    </span>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    className="block w-full rounded-lg border border-slate-600/60 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 shadow-sm focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/60 outline-none"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <div>
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-medium text-emerald-300 hover:text-emerald-200"
                  >
                    Sign in
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-1 inline-flex w-full items-center justify-center rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creating account...' : 'Sign up'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
