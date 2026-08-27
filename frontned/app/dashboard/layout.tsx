"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppHeader } from "@/components/dashboard/app-header"
import { UploadModalProvider } from "@/components/dashboard/upload-modal-context"
import { isAuthenticated } from "@/lib/auth"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login")
    }
  }, [router])

  return (
    <UploadModalProvider>
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#e8f0ff_0%,_#f4f6fa_40%,_#fafbfd_100%)]">
        <div className="sticky top-0 z-40 bg-[radial-gradient(ellipse_at_top,_#e8f0ff_0%,_#f4f6fa_55%,_transparent_100%)] backdrop-blur-sm">
          <AppHeader />
        </div>
        <main className="px-4 pb-8 pt-1 sm:px-6 lg:px-8">{children}</main>
      </div>
    </UploadModalProvider>
  )
}
