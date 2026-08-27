"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const iconBtn =
  "inline-flex size-10 items-center justify-center rounded-full border border-black/8 bg-white/70 text-[#333] backdrop-blur transition hover:bg-white"

type HeaderIconLinkProps = {
  href: string
  label: string
  children: ReactNode
  className?: string
  download?: boolean
}

export function HeaderIconLink({ href, label, children, className, download }: HeaderIconLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          download={download}
          aria-label={label}
          className={cn(iconBtn, "hidden sm:inline-flex", className)}
        >
          {children}
        </Link>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        sideOffset={8}
        className="rounded-full border-0 bg-[#111] px-3 py-1.5 text-xs font-medium text-white"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

type HeaderIconButtonProps = {
  label: string
  children: ReactNode
  onClick?: () => void
  className?: string
  showOnMobile?: boolean
}

export function HeaderIconButton({
  label,
  children,
  onClick,
  className,
  showOnMobile,
}: HeaderIconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className={cn(iconBtn, showOnMobile ? "inline-flex" : "hidden sm:inline-flex", className)}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        sideOffset={8}
        className="rounded-full border-0 bg-[#111] px-3 py-1.5 text-xs font-medium text-white"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
