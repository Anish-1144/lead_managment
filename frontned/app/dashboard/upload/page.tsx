"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useUploadModal } from "@/components/dashboard/upload-modal-context"

/** Old /dashboard/upload route → open modal on leads page */
export default function UploadRedirectPage() {
  const router = useRouter()
  const { openUploadModal } = useUploadModal()

  useEffect(() => {
    openUploadModal()
    router.replace("/dashboard")
  }, [openUploadModal, router])

  return null
}
