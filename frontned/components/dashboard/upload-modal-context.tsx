"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { UploadModal } from "./upload-modal"

type UploadModalContextValue = {
  openUploadModal: () => void
  closeUploadModal: () => void
}

const UploadModalContext = createContext<UploadModalContextValue | null>(null)

export function UploadModalProvider({
  children,
  onImported,
}: {
  children: ReactNode
  onImported?: () => void
}) {
  const [open, setOpen] = useState(false)

  const openUploadModal = useCallback(() => setOpen(true), [])
  const closeUploadModal = useCallback(() => setOpen(false), [])

  const value = useMemo(
    () => ({ openUploadModal, closeUploadModal }),
    [openUploadModal, closeUploadModal]
  )

  return (
    <UploadModalContext.Provider value={value}>
      {children}
      <UploadModal open={open} onOpenChange={setOpen} onImported={onImported} />
    </UploadModalContext.Provider>
  )
}

export function useUploadModal() {
  const ctx = useContext(UploadModalContext)
  if (!ctx) {
    throw new Error("useUploadModal must be used within UploadModalProvider")
  }
  return ctx
}
