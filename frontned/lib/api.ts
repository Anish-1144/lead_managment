import { getToken, clearAuth } from "./auth"
import type { Lead, Stats } from "./types"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7845"

type RequestOptions = RequestInit & { auth?: boolean }

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers || {})

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  if (options.auth !== false) {
    const token = getToken()
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (res.status === 401) {
    clearAuth()
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login"
    }
  }

  if (!res.ok) {
    let message = "Request failed"
    try {
      const data = await res.json()
      message = data.message || message
    } catch {
      /* ignore */
    }
    throw new Error(message)
  }

  if (res.headers.get("content-type")?.includes("application/json")) {
    return res.json() as Promise<T>
  }

  return res as unknown as T
}

export const api = {
  login(email: string, password: string) {
    return request<{ token: string; user: { id: string; name: string; email: string; role: string } }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
        auth: false,
      }
    )
  },

  register(name: string, email: string, password: string) {
    return request<{ token: string; user: { id: string; name: string; email: string; role: string } }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        auth: false,
      }
    )
  },

  getStats() {
    return request<Stats>("/api/leads/stats")
  },

  getCategories() {
    return request<{ categories: Array<{ id: string; name: string; isDefault: boolean }> }>(
      "/api/leads/categories"
    )
  },

  createCategory(name: string) {
    return request<{ category: { id: string; name: string; isDefault: boolean } }>(
      "/api/leads/categories",
      {
        method: "POST",
        body: JSON.stringify({ name }),
      }
    )
  },

  deleteCategory(id: string) {
    return request<{ message: string; name: string; leadsUpdated: number }>(
      `/api/leads/categories/${id}`,
      { method: "DELETE" }
    )
  },

  getLeads(params: Record<string, string | number | undefined> = {}) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v))
    })
    const q = qs.toString()
    return request<{
      leads: Lead[]
      pagination: { page: number; limit: number; total: number; pages: number }
    }>(`/api/leads${q ? `?${q}` : ""}`)
  },

  updateStatus(id: string, status: string, note?: string) {
    return request<Lead>(`/api/leads/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    })
  },

  updateLead(id: string, data: Record<string, unknown>) {
    return request<Lead>(`/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  },

  getFollowups(range: "today" | "overdue" | "upcoming") {
    return request<{ range: string; count: number; leads: Lead[] }>(
      `/api/leads/followups?range=${range}`
    )
  },

  getDuplicates() {
    return request<{ duplicates: Array<Record<string, unknown>> }>("/api/leads/duplicates")
  },

  resolveDuplicate(flagId: string) {
    return request<{ message: string }>(`/api/leads/duplicates/${flagId}/resolve`, {
      method: "PATCH",
    })
  },

  mergeDuplicate(flagId: string, keepId: string, discardId: string) {
    return request<{ message: string; lead: Lead }>(`/api/leads/duplicates/${flagId}/merge`, {
      method: "POST",
      body: JSON.stringify({ keepId, discardId }),
    })
  },

  async uploadExcel(file: File) {
    const form = new FormData()
    form.append("file", file)
    return request<{
      inserted: number
      duplicatesFound: unknown[]
      skippedRows: number
    }>("/api/leads/upload", {
      method: "POST",
      body: form,
    })
  },

  exportUrl(params: Record<string, string> = {}) {
    const qs = new URLSearchParams(params).toString()
    return `${API_URL}/api/leads/export${qs ? `?${qs}` : ""}`
  },

  getAdminOverview() {
    return request<{
      users: number
      leads: number
      unresolvedDuplicates: number
      categories: number
      byRole: Record<string, number>
      byStatus: Record<string, number>
      byCategory: Record<string, number>
    }>("/api/admin/overview")
  },

  getAdminUsers() {
    return request<{
      users: Array<{
        id: string
        name: string
        email: string
        role: string
        createdAt?: string
      }>
    }>("/api/admin/users")
  },

  updateUserRole(id: string, role: "user" | "admin") {
    return request<{ user: { id: string; name: string; email: string; role: string } }>(
      `/api/admin/users/${id}/role`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }
    )
  },

  deleteUser(id: string) {
    return request<{ message: string }>(`/api/admin/users/${id}`, {
      method: "DELETE",
    })
  },

  flushAllData() {
    return request<{
      message: string
      deleted: { leads: number; duplicates: number; categories: number }
    }>("/api/admin/flush", {
      method: "POST",
      body: JSON.stringify({ confirm: "FLUSH" }),
    })
  },
}
