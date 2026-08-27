"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Download,
  Headset,
  LogOut,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { clearAuth, getUser, type AuthUser } from "@/lib/auth"
import { useEffect, useState } from "react"
import { HeaderIconButton, HeaderIconLink } from "./header-icon"
import { useUploadModal } from "./upload-modal-context"
import { TooltipProvider } from "@/components/ui/tooltip"

const BASE_NAV = [
  { href: "/dashboard", label: "Dashboard", match: (p: string) => p === "/dashboard" },
  { href: "/dashboard/leads", label: "Leads", match: (p: string) => p.startsWith("/dashboard/leads") },
  { href: "/dashboard/follow-ups", label: "Follow-ups", match: (p: string) => p.startsWith("/dashboard/follow-ups") },
  { href: "/dashboard/closed-leads", label: "Closed Leads", match: (p: string) => p.startsWith("/dashboard/closed-leads") },
  { href: "/dashboard/duplicates", label: "Duplicates", match: (p: string) => p.startsWith("/dashboard/duplicates") },
]

const ADMIN_NAV = {
  href: "/dashboard/admin",
  label: "Admin",
  match: (p: string) => p.startsWith("/dashboard/admin"),
}

const EXPORT_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/leads/export`

export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { openUploadModal } = useUploadModal()
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    setUser(getUser())
  }, [])

  function logout() {
    clearAuth()
    router.push("/login")
  }

  const initial = user?.name?.charAt(0).toUpperCase() || "U"
  const nav = user?.role === "admin" ? [...BASE_NAV, ADMIN_NAV] : BASE_NAV

  return (
    <TooltipProvider delayDuration={200}>
      <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-[#111] text-[#d4ff00]">
            <Sparkles className="size-4" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-[#111]">LeadTrack</span>
        </Link>

        <nav className="flex max-w-[55%] items-center gap-1 overflow-x-auto rounded-full bg-[#1a1a1a] p-1.5 shadow-lg sm:max-w-none">
          {nav.map((item) => {
            const active = item.match(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm",
                  active ? "bg-[#d4ff00] text-[#111] shadow-sm" : "text-white/75 hover:text-white"
                )}
              >
                {active && (
                  <span className="mr-1.5 inline-block size-1.5 rounded-full bg-[#111] align-middle" />
                )}
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <HeaderIconButton label="Import Excel" onClick={openUploadModal}>
            <Upload className="size-4" />
          </HeaderIconButton>

          <HeaderIconLink href={EXPORT_URL} label="Export Excel">
            <Download className="size-4" />
          </HeaderIconLink>

          <HeaderIconLink
            href="/dashboard/support"
            label="Support"
            className={cn(
              pathname.startsWith("/dashboard/support") &&
                "bg-[#d4ff00] border-transparent text-[#111] hover:bg-[#d4ff00]"
            )}
          >
            <Headset className="size-4" />
          </HeaderIconLink>

          <HeaderIconLink
            href="/dashboard/profile"
            label="Profile"
            className={cn(
              "!inline-flex",
              pathname.startsWith("/dashboard/profile")
                ? "bg-[#d4ff00] border-transparent text-[#111] hover:bg-[#d4ff00]"
                : "bg-[#111] text-[#d4ff00] border-transparent hover:bg-[#222] hover:text-[#d4ff00]"
            )}
          >
            {pathname.startsWith("/dashboard/profile") ? (
              <UserRound className="size-4" />
            ) : (
              <span className="text-sm font-semibold">{initial}</span>
            )}
          </HeaderIconLink>

          <HeaderIconButton label="Log out" onClick={logout} showOnMobile className="md:hidden">
            <LogOut className="size-4" />
          </HeaderIconButton>
        </div>
      </header>
    </TooltipProvider>
  )
}
