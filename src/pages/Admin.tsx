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
import { Form } from '../components/Form'
import { tokenStorage } from '../utils/token'

const statusLabels = {
  pending: 'Čeka potvrdu',
  confirmed: 'Potvrđena',
  expired: 'Istekla',
} satisfies Record<AdminReservation['status'], string>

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
    a.download = 'rezervacije.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const rows = list.data?.filter(r => [ticketId(r.id), r.name, r.email, statusLabels[r.status]]
    .some(value => value.toLowerCase().includes(filter.trim().toLowerCase())))

  return <section className="paper admin">
    <header><Link to="/">{show.data?.title} · Blagajna</Link>
      <button className="link" onClick={() => { tokenStorage.clear(); window.location.replace('/admin/login') }}>Odjavite se</button>
    </header>
    <h2>Rezervacije</h2>
    {show.data && <p>Slobodna mesta: {show.data.available} od {show.data.capacity}</p>}
    <div className="tools">
      <input type="search" value={filter} onChange={e => setFilter(e.target.value)}
        placeholder="Karta, ime, imejl ili status" aria-label="Pretražite rezervacije" />
      <button className="secondary" onClick={download} disabled={csv.isFetching}><Download />Izvezite sve u CSV</button>
      <button className="primary" onClick={() => setDialog({ mode: 'create' })}><Plus />Dodajte rezervaciju</button>
    </div>
    <div className="scroll">
      <table>
        <thead><tr><th>Karta</th><th>Ime i prezime</th><th>Imejl</th><th>Broj mesta</th><th>Status</th><th>Radnje</th></tr></thead>
        <tbody>{rows?.map(r => <tr key={r.id}>
          <td>{ticketId(r.id)}</td><td>{r.name}</td><td>{r.email}</td><td>{r.seats}</td>
          <td className={r.status}>{statusLabels[r.status]}{r.status === 'pending' && ' do ' + deadline(r.expires_at)}</td>
          <td>
            <button className="icon" aria-label={'Izmenite ' + r.name} onClick={() => setDialog({ mode: 'edit', row: r })}><Pencil /></button>
            <button className="icon error" aria-label={'Obrišite ' + r.name} onClick={() => setDialog({ mode: 'delete', row: r })}><Trash2 /></button>
          </td>
        </tr>)}</tbody>
      </table>
    </div>
    {list.isError ? <button onClick={() => list.refetch()}>Učitajte ponovo</button> :
      !rows?.length && <p>{list.isPending ? 'Učitavanje…' : 'Nema pronađenih rezervacija.'}</p>}
    {dialog && <Modal title={dialog.mode === 'delete' ? 'Obrisati rezervaciju?' : row ? 'Izmenite ' + ticketId(row.id) : 'Nova rezervacija'}
      busy={busy} close={close}>
      {error && <p className="error" role="alert">{getErrorMessage(error)}</p>}
      {dialog.mode === 'delete' ? <>
        <p>Rezervacija na ime {dialog.row.name} biće trajno obrisana, a karta više neće važiti.</p>
        <button className="primary danger" disabled={busy}
          onClick={() => remove.mutate({ reservationId: dialog.row.id })}>Obrišite rezervaciju</button>
      </> : <Form onSubmit={e => {
        e.preventDefault()
        const data = { ...bookingData(e.currentTarget), confirmed: new FormData(e.currentTarget).has('confirmed') }
        if (row) edit.mutate({ reservationId: row.id, data })
        else create.mutate({ data })
      }}>
        <BookingFields initial={row} max={show.data?.capacity ?? 1} />
        <label><input type="checkbox" name="confirmed" defaultChecked={!row || row.status === 'confirmed'} /> Potvrđena rezervacija</label>
        <small>Ako polje nije označeno, gost mora da potvrdi rezervaciju putem imejla u roku od 15 minuta. Imejl se šalje pri kreiranju ili obnovi rezervacije i pri promeni adrese.</small>
        <button className="primary" disabled={busy}>{busy ? 'Čuvanje…' : 'Sačuvajte rezervaciju'}</button>
      </Form>}
    </Modal>}
  </section>
}
