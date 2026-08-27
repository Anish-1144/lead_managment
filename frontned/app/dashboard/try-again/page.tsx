"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function TryAgainRedirectPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace("/dashboard/closed-leads?filter=try-again")
  }, [router])
  return null
}
