export const DEFAULT_CATEGORIES = ["Premium", "Mid-Range", "Budget", "Fee Not Listed"] as const

/** @deprecated use DEFAULT_CATEGORIES — categories are now dynamic */
export const CATEGORIES = DEFAULT_CATEGORIES

export const DEAL_STATUSES = [
  "New",
  "In Progress",
  "Interested",
  "Not Interested",
  "RNR",
  "Call Back Requested",
  "Closed Won",
  "Closed Lost",
] as const

export type Category = string
export type DealStatus = (typeof DEAL_STATUSES)[number]

export type Lead = {
  _id: string
  schoolName?: string
  board?: string
  feesText?: string
  feeMax?: number
  city?: string
  contactPerson?: string
  designation?: string
  phoneNormalized?: string
  phoneRaw?: string
  email?: string
  dateOfCall?: string
  actionTaken?: string
  followUpDate?: string
  comment1?: string
  comment2?: string
  comment3?: string
  dealStatus: DealStatus | string
  category?: Category | string
  distance?: string
  history?: Array<{
    oldStatus?: string
    newStatus: string
    note?: string
    changedAt?: string
  }>
  createdAt?: string
  updatedAt?: string
}

export type Stats = {
  total: number
  unresolvedDuplicates: number
  byCategory: Record<string, number>
  byStatus: Record<string, number>
}
