import { useMemo, useState } from 'react'
import {
  AdminDataTable,
  TableCell,
  TableMonoCell,
  TableRow,
} from '@/components/admin/AdminDataTable'
import { AdminRail } from '@/components/admin/AdminRail'
import { AdminWorkspace } from '@/components/admin/AdminWorkspace'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useCities, useCreateCity, useUpdateCity } from '@/lib/queries/cities'

const EMPTY_FORM = { name: '', code: '', isActive: true }

const CITY_COLUMNS = [
  { id: 'name', header: 'Name' },
  { id: 'code', header: 'Code' },
  { id: 'status', header: 'Status' },
]

export function CitiesPage() {
  const { data, isPending, isError, error, refetch } = useCities()
  const createCity = useCreateCity()
  const updateCity = useUpdateCity()

  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const cities = data?.cities || []
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return cities
    return cities.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q),
    )
  }, [cities, search])

  const railOpen = creating || Boolean(selectedId)

  function openCreate() {
    setCreating(true)
    setSelectedId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  function openEdit(city) {
    setCreating(false)
    setSelectedId(city._id)
    setForm({
      name: city.name || '',
      code: city.code || '',
      isActive: city.isActive !== false,
    })
    setFormError('')
  }

  function closeRail() {
    setCreating(false)
    setSelectedId(null)
    setFormError('')
  }

  async function handleSave(event) {
    event.preventDefault()
    setFormError('')
    try {
      if (creating) {
        await createCity.mutateAsync({
          name: form.name.trim(),
          code: form.code.trim() || undefined,
          isActive: form.isActive,
        })
      } else {
        await updateCity.mutateAsync({
          id: selectedId,
          name: form.name.trim(),
          code: form.code.trim(),
          isActive: form.isActive,
        })
      }
      closeRail()
    } catch (err) {
      setFormError(err.message || 'Could not save city')
    }
  }

  const saving = createCity.isPending || updateCity.isPending

  return (
    <AdminWorkspace
      rail={
        railOpen ? (
          <AdminRail
            title={creating ? 'New city' : 'Edit city'}
            badge={creating ? 'Create' : 'Edit'}
            onClose={closeRail}
            footer={
              <Button
                type="submit"
                form="city-form"
                variant="cta"
                className="w-full"
                disabled={saving}
              >
                {saving ? 'Saving…' : creating ? 'Create city' : 'Save city changes'}
              </Button>
            }
          >
            <form id="city-form" className="space-y-4" onSubmit={handleSave}>
              <Field label="Name" htmlFor="city-name">
                <Input
                  id="city-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="border-white/20 bg-white/10 text-on-primary-container placeholder:text-white/50"
                />
              </Field>
              <Field label="Code (optional)" htmlFor="city-code">
                <Input
                  id="city-code"
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  className="border-white/20 bg-white/10 font-mono text-on-primary-container placeholder:text-white/50"
                />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.checked }))
                  }
                  className="size-4 rounded border-white/30"
                />
                Active (shown in customer search)
              </label>
              {formError ? (
                <p className="text-sm text-amber-tint" role="alert">
                  {formError}
                </p>
              ) : null}
            </form>
          </AdminRail>
        ) : null
      }
    >
      <PageHeader
        title="Cities"
        description="Manage origin and destination platforms."
        action={
          <Button type="button" variant="cta" onClick={openCreate}>
            Add city
          </Button>
        }
      />

      <div className="mb-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search city name or code"
          className="max-w-sm bg-card"
        />
      </div>

      {isPending && !data ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No cities found"
          description={
            search
              ? 'Try a different search.'
              : 'Create the first city to start building routes.'
          }
          action={
            !search ? (
              <Button type="button" variant="cta" size="sm" onClick={openCreate}>
                Add city
              </Button>
            ) : null
          }
        />
      ) : (
        <AdminDataTable columns={CITY_COLUMNS}>
          {filtered.map((city) => (
            <TableRow
              key={city._id}
              className="cursor-pointer"
              data-state={selectedId === city._id ? 'selected' : undefined}
              onClick={() => openEdit(city)}
            >
              <TableCell className="font-medium">{city.name}</TableCell>
              <TableMonoCell>{city.code || '—'}</TableMonoCell>
              <TableCell>
                <StatusBadge status={city.isActive ? 'active' : 'inactive'} />
              </TableCell>
            </TableRow>
          ))}
        </AdminDataTable>
      )}
    </AdminWorkspace>
  )
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-on-primary-container/80">
        {label}
      </Label>
      {children}
    </div>
  )
}
