import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import { CustomScrollArea } from '@/components/CustomScrollArea'
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  LoadingScreen,
  PageHeader,
  Panel,
  Select,
} from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import type { User } from '@/types'

interface CreateForm {
  name: string
  username?: string
}

interface CredentialRow {
  name: string
  username: string
  password: string
}

const CREDENTIALS_KEY = 'ss_temp_credentials'

function readStoredCredentials(): CredentialRow[] {
  try {
    const raw = localStorage.getItem(CREDENTIALS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CredentialRow[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeStoredCredentials(rows: CredentialRow[]) {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(rows))
}

export function EmployeesPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [credentials, setCredentials] = useState<CredentialRow[]>(() => readStoredCredentials())
  const [showPasswords, setShowPasswords] = useState(true)
  const [copied, setCopied] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [exclusionIds, setExclusionIds] = useState<string[]>([])
  const [mutual, setMutual] = useState(false)
  const [bulkText, setBulkText] = useState('')
  const [search, setSearch] = useState('')

  const createForm = useForm<CreateForm>({ defaultValues: { name: '', username: '' } })

  const appendCredentials = (entries: CredentialRow[]) => {
    setCredentials((prev) => {
      const next = [...prev]
      for (const entry of entries) {
        const idx = next.findIndex((c) => c.username === entry.username)
        if (idx >= 0) next[idx] = entry
        else next.push(entry)
      }
      writeStoredCredentials(next)
      return next
    })
    setShowPasswords(true)
    setCopied(false)
  }

  const clearCredentials = () => {
    setCredentials([])
    writeStoredCredentials([])
    setCopied(false)
  }

  const credentialsText = credentials
    .map((c) => `${c.name} | ${c.username} | ${c.password}`)
    .join('\n')

  const copyCredentials = async () => {
    try {
      await navigator.clipboard.writeText(credentialsText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const copyOne = async (row: CredentialRow) => {
    try {
      await navigator.clipboard.writeText(`${row.username} / ${row.password}`)
      setNotice(`Copied ${row.username}`)
    } catch {
      setError('Could not copy to clipboard')
    }
  }

  const load = async () => {
    setUsers(await adminService.getUsers())
  }

  useEffect(() => {
    ;(async () => {
      try {
        await load()
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const selected = users.find((u) => u.id === selectedId) || null

  useEffect(() => {
    if (selected) setExclusionIds(selected.excludedUserIds || [])
  }, [selected])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)
    )
  }, [users, search])

  const passwordByUsername = useMemo(() => {
    const map = new Map<string, string>()
    for (const row of credentials) map.set(row.username, row.password)
    return map
  }, [credentials])

  const onCreate = createForm.handleSubmit(async (values) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const result = await adminService.createUser({
        name: values.name,
        username: values.username || undefined,
      })
      appendCredentials([
        {
          name: result.user.name,
          username: result.user.username,
          password: result.temporaryPassword,
        },
      ])
      createForm.reset()
      await load()
      setNotice(`Created ${result.user.name}`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  })

  const onBulk = async () => {
    const names = bulkText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (names.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const created = await adminService.bulkCreateUsers(names.map((name) => ({ name })))
      setNotice(`Created ${created.length} employees`)
      appendCredentials(
        created.map((c) => ({
          name: c.user.name,
          username: c.user.username,
          password: c.temporaryPassword,
        }))
      )
      setBulkText('')
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onToggleActive = async (user: User) => {
    setBusy(true)
    setError(null)
    try {
      await adminService.updateUserStatus(user.id, !user.isActive)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onResetPassword = async (user: User) => {
    setBusy(true)
    setError(null)
    try {
      const result = await adminService.resetPassword(user.id)
      appendCredentials([
        {
          name: result.user.name,
          username: result.user.username,
          password: result.temporaryPassword,
        },
      ])
      setNotice(`Password reset for ${result.user.name}`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onSaveExclusions = async () => {
    if (!selected) return
    setBusy(true)
    setError(null)
    try {
      await adminService.updateExclusions(selected.id, exclusionIds, mutual)
      setNotice(`Exclusions saved for ${selected.name}`)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingScreen />

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Create accounts, reset passwords, and manage directional exclusions."
      />

      <div className="space-y-5">
      {(error || notice) && (
        <div className="space-y-2">
          {error ? <Alert tone="error">{error}</Alert> : null}

          {notice ? <Alert tone="success">{notice}</Alert> : null}

        </div>

      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
        <Panel className="!p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl leading-none text-cream">Directory</h2>

            <Input
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-[11rem] !py-2 text-sm"
            />
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <Button
              variant="ghost"
              className="!h-8 !gap-1.5 !px-2.5 !py-0 text-xs"
              disabled={credentials.length === 0}
              onClick={() => setShowPasswords((v) => !v)}
            >
              {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
              {showPasswords ? 'Hide' : 'Show'}
            </Button>

            <Button
              variant="gold"
              className="!h-8 !px-2.5 !py-0 text-xs"
              disabled={credentials.length === 0}
              onClick={copyCredentials}
            >
              {copied ? 'Copied' : 'Copy all'}
            </Button>

            <Button
              variant="ghost"
              className="!h-8 !px-2.5 !py-0 text-xs"
              disabled={credentials.length === 0}
              onClick={clearCredentials}
            >
              Clear
            </Button>

            <span className="ml-1 text-[11px] text-mist">
              Passwords stay in this browser after create/reset
            </span>

          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No employees yet"
              body="Create the first account in the panel on the right."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/8">
              <CustomScrollArea axis="x" className="w-full">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead className="bg-night/50 text-[10px] uppercase tracking-[0.14em] text-mist">
                    <tr>
                      <th className="px-3 py-2 font-medium">Name</th>

                      <th className="px-3 py-2 font-medium">Username</th>

                      <th className="px-3 py-2 font-medium">Temp password</th>

                      <th className="px-3 py-2 font-medium">Status</th>

                      <th className="px-3 py-2 font-medium">Form</th>

                      <th className="px-3 py-2 font-medium">Actions</th>

                    </tr>

                  </thead>

                  <tbody>
                    {filtered.map((user) => {
                      const tempPassword = passwordByUsername.get(user.username)
                      return (
                        <tr key={user.id} className="border-t border-white/6 align-middle">
                          <td className="px-3 py-2.5 text-cream">{user.name}</td>

                          <td className="px-3 py-2.5 text-mist">{user.username}</td>

                          <td className="px-3 py-2.5">
                            {tempPassword ? (
                              <div className="flex items-center gap-2 whitespace-nowrap">
                                <span className="font-mono text-xs text-gold-soft">
                                  {showPasswords ? tempPassword : '••••••••••••'}
                                </span>

                                <button
                                  type="button"
                                  className="shrink-0 text-[11px] text-mist underline-offset-2 hover:text-gold-soft hover:underline"
                                  onClick={() =>
                                    copyOne({
                                      name: user.name,
                                      username: user.username,
                                      password: tempPassword,
                                    })
                                  }
                                >
                                  Copy
                                </button>

                              </div>

                            ) : (
                              <span className="text-mist/50">—</span>

                            )}
                          </td>

                          <td className="px-3 py-2.5">
                            <Badge tone={user.isActive ? 'success' : 'danger'}>
                              {user.isActive ? 'Active' : 'Off'}
                            </Badge>

                          </td>

                          <td className="px-3 py-2.5">
                            <Badge tone={user.questionnaireComplete ? 'gold' : 'warn'}>
                              {user.questionnaireComplete ? 'Done' : 'Pending'}
                            </Badge>

                          </td>

                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                className="!h-7 !px-2 !py-0 !text-[11px]"
                                onClick={() => setSelectedId(user.id)}
                              >
                                Exclude
                              </Button>

                              <Button
                                variant="ghost"
                                className="!h-7 !px-2 !py-0 !text-[11px]"
                                loading={busy}
                                onClick={() => onToggleActive(user)}
                              >
                                {user.isActive ? 'Off' : 'On'}
                              </Button>

                              <Button
                                variant="ghost"
                                className="!h-7 !px-2 !py-0 !text-[11px]"
                                loading={busy}
                                onClick={() => onResetPassword(user)}
                              >
                                Reset
                              </Button>

                            </div>

                          </td>

                        </tr>

                      )
                    })}
                  </tbody>

                </table>

              </CustomScrollArea>

            </div>

          )}
        </Panel>

        <div className="space-y-5">
          <Panel className="!p-4 sm:!p-5">
            <h2 className="font-display text-2xl leading-none text-cream">Add employees</h2>

            <form className="mt-4 space-y-3" onSubmit={onCreate}>
              <Field label="Full name" error={createForm.formState.errors.name?.message}>
                <Input {...createForm.register('name', { required: 'Required' })} />
              </Field>

              <Field label="Username (optional)">
                <Input
                  placeholder="auto-generated if blank"
                  {...createForm.register('username')}
                />
              </Field>

              <Button type="submit" loading={busy} className="w-full sm:w-auto">
                Create account
              </Button>

            </form>

            <div className="my-5 h-px bg-white/8" />

            <p className="text-xs font-medium uppercase tracking-[0.14em] text-mist">
              Or bulk create
            </p>

            <p className="mt-1 text-sm text-mist">One full name per line.</p>

            <textarea
              className="input-field mt-3 min-h-24 resize-y"
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Alice Sharma\nBob Fernandes'}
            />
            <Button
              className="mt-3 w-full sm:w-auto"
              variant="gold"
              loading={busy}
              onClick={onBulk}
            >
              Create all
            </Button>

          </Panel>

          <Panel className="!p-4 sm:!p-5">
            <h2 className="font-display text-2xl leading-none text-cream">Exclusions</h2>

            <p className="mt-2 text-sm text-mist">
              Prevent someone from being assigned a specific recipient.
            </p>

            <div className="mt-4">
              <Field label="Employee">
                <Select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                  <option value="">Select employee</option>

                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>

                  ))}
                </Select>

              </Field>

            </div>

            {selected ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-cream/80">
                  <span className="text-gold-soft">{selected.name}</span> will never be assigned

                  to:
                </p>

                <CustomScrollArea className="max-h-44 overflow-hidden rounded-xl border border-white/8 bg-night/35">
                  <div className="space-y-1 p-2.5">
                    {users
                      .filter((u) => u.id !== selected.id && u.isActive)
                      .map((u) => {
                        const checked = exclusionIds.includes(u.id)
                        return (
                          <label
                            key={u.id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-cream hover:bg-white/5"
                          >
                            <input
                              type="checkbox"
                              className="accent-[var(--color-gold)]"
                              checked={checked}
                              onChange={(e) => {
                                setExclusionIds((prev) =>
                                  e.target.checked
                                    ? [...prev, u.id]
                                    : prev.filter((id) => id !== u.id)
                                )
                              }}
                            />
                            {u.name}
                          </label>

                        )
                      })}
                  </div>

                </CustomScrollArea>

                <label className="flex items-start gap-2.5 text-sm text-mist">
                  <input
                    type="checkbox"
                    className="mt-0.5 accent-[var(--color-gold)]"
                    checked={mutual}
                    onChange={(e) => setMutual(e.target.checked)}
                  />
                  <span>Make mutual (exclude both directions)</span>

                </label>

                <Button loading={busy} onClick={onSaveExclusions} className="w-full sm:w-auto">
                  Save exclusions
                </Button>

              </div>

            ) : null}
          </Panel>

        </div>

      </div>

      </div>

    </div>

  )
}
