import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Pencil, Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import {
  useGetShow, useListReservations, useCreateReservation, useDeleteReservation, useEditReservation,
  useExportReservations, type AdminReservation,
} from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { BookingFields } from '../components/BookingFields'
import { Modal } from '../components/Modal'
import { bookingData, deadline, ticketId } from '../utils/booking'
import { tokenStorage } from '../utils/token'

type Dialog = { mode: 'create', row?: undefined } | { mode: 'edit' | 'delete', row: AdminReservation }

export function Admin() {
  const cache = useQueryClient()
  const [dialog, setDialog] = useState<Dialog>()
  const [filter, setFilter] = useState('')
  const options = { query: { refetchInterval: 15000 } }
  const list = useListReservations(options)
  const show = useGetShow(options)
  const csv = useExportReservations({ query: { enabled: false } })
  const changes = { mutation: { onSuccess: () => {
    setDialog(undefined)
    void cache.invalidateQueries()
  } } }
  const create = useCreateReservation(changes)
  const edit = useEditReservation(changes)
  const remove = useDeleteReservation(changes)
  const busy = create.isPending || edit.isPending || remove.isPending
  const error = create.error || edit.error || remove.error
  const row = dialog?.row
  const close = () => {
    create.reset()
    edit.reset()
    remove.reset()
    setDialog(undefined)
  }

  async function download() {
    const result = await csv.refetch()
    if (!result.isSuccess) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff', result.data], { type: 'text/csv' }))
    a.download = 'reservations.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const rows = list.data?.filter(r => [ticketId(r.id), r.name, r.email, r.status]
    .some(value => value.toLowerCase().includes(filter.trim().toLowerCase())))

  return <section className="paper admin">
    <header><Link to="/">{show.data?.title} · Box office</Link>
      <button className="link" onClick={() => { tokenStorage.clear(); window.location.replace('/admin/login') }}>Sign out</button>
    </header>
    <h2>Reservations</h2>
    {show.data && <p>{show.data.available} of {show.data.capacity} seats available</p>}
    <div className="tools">
      <input type="search" value={filter} onChange={e => setFilter(e.target.value)}
        placeholder="Search tickets, guests or status" aria-label="Search reservations" />
      <button className="secondary" onClick={download} disabled={csv.isFetching}><Download />Export all CSV</button>
      <button className="primary" onClick={() => setDialog({ mode: 'create' })}><Plus />Add reservation</button>
    </div>
    <div className="scroll">
      <table>
        <thead><tr><th>Ticket</th><th>Name</th><th>Email</th><th>Seats</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows?.map(r => <tr key={r.id}>
          <td>{ticketId(r.id)}</td><td>{r.name}</td><td>{r.email}</td><td>{r.seats}</td>
          <td className={r.status}>{r.status}{r.status === 'pending' && ' until ' + deadline(r.expires_at)}</td>
          <td>
            <button className="icon" aria-label={'Edit ' + r.name} onClick={() => setDialog({ mode: 'edit', row: r })}><Pencil /></button>
            <button className="icon error" aria-label={'Delete ' + r.name} onClick={() => setDialog({ mode: 'delete', row: r })}><Trash2 /></button>
          </td>
        </tr>)}</tbody>
      </table>
    </div>
    {list.isError ? <button onClick={() => list.refetch()}>Retry loading</button> :
      !rows?.length && <p>{list.isPending ? 'Loading…' : 'No reservations found.'}</p>}
    {dialog && <Modal title={dialog.mode === 'delete' ? 'Delete reservation?' : row ? 'Edit ' + ticketId(row.id) : 'New reservation'}
      busy={busy} close={close}>
      {error && <p className="error" role="alert">{getErrorMessage(error)}</p>}
      {dialog.mode === 'delete' ? <>
        <p>This will permanently remove {dialog.row.name}’s reservation and invalidate the ticket.</p>
        <button className="primary danger" disabled={busy}
          onClick={() => remove.mutate({ reservationId: dialog.row.id })}>Delete reservation</button>
      </> : <form onSubmit={e => {
        e.preventDefault()
        const data = { ...bookingData(e.currentTarget), confirmed: new FormData(e.currentTarget).has('confirmed') }
        if (row) edit.mutate({ reservationId: row.id, data })
        else create.mutate({ data })
      }}>
        <BookingFields initial={row} max={show.data?.capacity ?? 1} />
        <label><input type="checkbox" name="confirmed" defaultChecked={!row || row.status === 'confirmed'} /> Confirmed</label>
        <small>Unchecked reservations require email confirmation within 15 minutes. New reservations, renewed holds and address changes send an email.</small>
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save reservation'}</button>
      </form>}
    </Modal>}
  </section>
}
