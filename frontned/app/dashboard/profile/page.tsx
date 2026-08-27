"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut, Shield, UserRound } from "lucide-react"
import { clearAuth, getUser, type AuthUser } from "@/lib/auth"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    setUser(getUser())
  }, [])

  function logout() {
    clearAuth()
    router.push("/login")
  }

  const initial = user?.name?.charAt(0).toUpperCase() || "?"

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Profile</h1>
        <p className="text-sm text-[#777]">Your account details for LeadTrack</p>
      </div>

      <div className="mx-auto w-full max-w-lg rounded-[28px] border border-black/5 bg-[#f3f4f6]/90 p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-[#111] text-2xl font-semibold text-[#d4ff00]">
            {initial}
          </span>
          <div>
            <h2 className="text-xl font-semibold text-[#111]">{user?.name || "—"}</h2>
            <p className="text-sm text-[#666]">{user?.email || "—"}</p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            <UserRound className="size-4 text-[#666]" />
            <div>
              <p className="text-xs text-[#888]">Full name</p>
              <p className="text-sm font-medium text-[#222]">{user?.name || "—"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            <Shield className="size-4 text-[#666]" />
            <div>
              <p className="text-xs text-[#888]">Role</p>
              <p className="text-sm font-medium capitalize text-[#222]">{user?.role || "user"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            <span className="flex size-4 items-center justify-center rounded-full bg-[#d4ff00] text-[10px] font-bold text-[#111]">
              @
            </span>
            <div>
              <p className="text-xs text-[#888]">Email</p>
              <p className="text-sm font-medium text-[#222]">{user?.email || "—"}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111] text-sm font-medium text-white hover:bg-[#222]"
        >
          <LogOut className="size-4" />
          Log out
        </button>
      </div>
    </div>
  )
}
