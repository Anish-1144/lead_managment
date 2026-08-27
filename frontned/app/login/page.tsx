"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Sparkles } from "lucide-react"
import { api } from "@/lib/api"
import { setAuth } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const result =
        mode === "login"
          ? await api.login(email, password)
          : await api.register(name, email, password)

      setAuth(result.token, result.user)
      router.push(result.user.role === "admin" ? "/dashboard/admin" : "/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,_#e8f0ff_0%,_#f7f8fb_45%,_#ffffff_100%)]">
      <div className="pointer-events-none absolute -left-24 top-20 size-72 rounded-full bg-[#d4ff00]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 size-80 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#111] text-[#d4ff00]">
            <Sparkles className="size-4" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-[#111]">LeadTrack</span>
        </Link>

        <div className="rounded-[32px] border border-black/5 bg-white/80 p-7 shadow-xl backdrop-blur sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111]">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="mt-1 text-sm text-[#666]">
            School leads call tracker for your sales team
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[#333]">Name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-black/8 bg-[#f7f8fb] px-4 text-sm outline-none ring-[#d4ff00] focus:ring-2"
                  placeholder="Your name"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#333]">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-2xl border border-black/8 bg-[#f7f8fb] px-4 text-sm outline-none ring-[#d4ff00] focus:ring-2"
                placeholder="you@company.com"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#333]">Password</span>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-2xl border border-black/8 bg-[#f7f8fb] px-4 text-sm outline-none ring-[#d4ff00] focus:ring-2"
                placeholder="••••••••"
              />
            </label>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center rounded-full bg-[#111] text-sm font-medium text-white transition hover:bg-[#222] disabled:opacity-60"
            >
              {loading ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#666]">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="font-medium text-[#111] underline-offset-2 hover:underline"
              onClick={() => {
                setError("")
                setMode(mode === "login" ? "register" : "login")
              }}
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
