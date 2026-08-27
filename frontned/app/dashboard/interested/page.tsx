"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function InterestedRedirectPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace("/dashboard/closed-leads?filter=Interested")
  }, [router])
  return null
}
