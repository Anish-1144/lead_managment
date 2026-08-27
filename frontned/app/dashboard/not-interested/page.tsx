"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function NotInterestedRedirectPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace("/dashboard/closed-leads?filter=Not%20Interested")
  }, [router])
  return null
}
