"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Shield, Trash2, Users, DatabaseZap } from "lucide-react"
import { api } from "@/lib/api"
import { getUser, isAdmin } from "@/lib/auth"
import { cn } from "@/lib/utils"

type Overview = {
  users: number
  leads: number
  unresolvedDuplicates: number
  categories: number
  byRole: Record<string, number>
  byStatus: Record<string, number>
  byCategory: Record<string, number>
}

type AdminUser = {
  id: string
  name: string
  email: string
  role: string
  createdAt?: string
}

export default function AdminPage() {
  const router = useRouter()
  const [allowed, setAllowed] = useState(false)
  const [overview, setOverview] = useState<Overview | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [flushing, setFlushing] = useState(false)
  const me = getUser()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [ov, userList] = await Promise.all([api.getAdminOverview(), api.getAdminUsers()])
      setOverview(ov)
      setUsers(userList.users)
    } catch (err) {
      console.error(err)
      if (err instanceof Error && err.message.toLowerCase().includes("admin")) {
        router.replace("/dashboard")
      }
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!isAdmin()) {
      router.replace("/dashboard")
      return
    }
    setAllowed(true)
    load()
  }, [router, load])

  async function toggleRole(user: AdminUser) {
    const next = user.role === "admin" ? "user" : "admin"
    setBusyId(user.id)
    try {
      const { user: updated } = await api.updateUserRole(user.id, next)
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: updated.role } : u)))
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update role")
    } finally {
      setBusyId(null)
    }
  }

  async function removeUser(user: AdminUser) {
    if (!confirm(`Delete ${user.email}?`)) return
    setBusyId(user.id)
    try {
      await api.deleteUser(user.id)
      setUsers((prev) => prev.filter((u) => u.id !== user.id))
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete user")
    } finally {
      setBusyId(null)
    }
  }

  async function flushData() {
    const first = confirm(
      "Flush ALL lead data?\n\nThis deletes every lead, duplicate flag, and custom category.\nUser accounts are kept.\n\nThis cannot be undone."
    )
    if (!first) return

    const typed = window.prompt('Type FLUSH to confirm wipe:')
    if (typed !== "FLUSH") {
      if (typed != null) alert("Cancelled — confirmation text did not match.")
      return
    }

    setFlushing(true)
    try {
      const result = await api.flushAllData()
      alert(
        `Flushed successfully.\nLeads: ${result.deleted.leads}\nDuplicates: ${result.deleted.duplicates}\nCategories reset: ${result.deleted.categories}`
      )
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Flush failed")
    } finally {
      setFlushing(false)
    }
  }

  if (!allowed) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#777]">Checking access…</div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Admin panel</h1>
        <p className="text-sm text-[#777]">System overview and user management</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-rose-200 bg-rose-50/80 p-4 sm:p-5">
        <div>
          <h2 className="flex items-center gap-2 font-semibold text-rose-900">
            <DatabaseZap className="size-4" />
            Danger zone
          </h2>
          <p className="mt-1 text-sm text-rose-800/80">
            Flush all leads, duplicates, and custom categories in one click. User accounts stay.
          </p>
        </div>
        <button
          type="button"
          disabled={flushing}
          onClick={flushData}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-rose-600 px-5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
        >
          <Trash2 className="size-4" />
          {flushing ? "Flushing…" : "Flush all data"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={overview?.users} loading={loading} />
        <StatCard label="Leads" value={overview?.leads} loading={loading} />
        <StatCard label="Categories" value={overview?.categories} loading={loading} />
        <StatCard
          label="Open duplicates"
          value={overview?.unresolvedDuplicates}
          loading={loading}
          accent
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-[#111]">
            <Shield className="size-4" />
            Leads by status
          </h2>
          {loading ? (
            <p className="text-sm text-[#777]">Loading…</p>
          ) : (
            <ul className="space-y-2">
              {Object.entries(overview?.byStatus || {}).map(([status, count]) => (
                <li key={status} className="flex items-center justify-between text-sm">
                  <span className="text-[#555]">{status}</span>
                  <span className="font-semibold text-[#111]">{count}</span>
                </li>
              ))}
              {!Object.keys(overview?.byStatus || {}).length && (
                <li className="text-sm text-[#777]">No leads yet</li>
              )}
            </ul>
          )}
        </div>

        <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5">
          <h2 className="mb-3 font-semibold text-[#111]">Leads by category</h2>
          {loading ? (
            <p className="text-sm text-[#777]">Loading…</p>
          ) : (
            <ul className="space-y-2">
              {Object.entries(overview?.byCategory || {}).map(([cat, count]) => (
                <li key={cat} className="flex items-center justify-between text-sm">
                  <span className="text-[#555]">{cat}</span>
                  <span className="font-semibold text-[#111]">{count}</span>
                </li>
              ))}
              {!Object.keys(overview?.byCategory || {}).length && (
                <li className="text-sm text-[#777]">No leads yet</li>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5">
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-[#111]">
          <Users className="size-4" />
          Users
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-[#888]">
                <th className="pb-3 pr-3 font-medium">Name</th>
                <th className="pb-3 pr-3 font-medium">Email</th>
                <th className="pb-3 pr-3 font-medium">Role</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-black/5">
                  <td className="py-3 pr-3 font-medium text-[#111]">{user.name}</td>
                  <td className="py-3 pr-3 text-[#555]">{user.email}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                        user.role === "admin" ? "bg-[#d4ff00] text-[#111]" : "bg-white text-[#555]"
                      )}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === user.id || user.id === me?.id}
                        onClick={() => toggleRole(user)}
                        className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#333] disabled:opacity-40"
                      >
                        Make {user.role === "admin" ? "user" : "admin"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === user.id || user.id === me?.id}
                        onClick={() => removeUser(user)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#111] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
                      >
                        <Trash2 className="size-3" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!users.length && !loading && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#777]">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  loading,
  accent,
}: {
  label: string
  value?: number
  loading?: boolean
  accent?: boolean
}) {
  return (
    <div className="rounded-[24px] border border-black/5 bg-[#f3f4f6] p-4">
      <p className="text-sm text-[#666]">{label}</p>
      <p className={cn("mt-1 text-3xl font-semibold text-[#111]", accent && "text-[#b45309]")}>
        {loading ? "—" : value ?? 0}
      </p>
    </div>
  )
}
