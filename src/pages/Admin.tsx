import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Download, Link2, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import {
  useGetShow, useListReservations, useCreateReservation, useDeleteReservation, useEditReservation,
  getTicketLink, useConfirmReservation, useExportReservations, type AdminReservation,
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

type Dialog = { mode: 'create', row?: undefined } | { mode: 'edit' | 'delete' | 'confirm', row: AdminReservation }

export function Admin() {
  const cache = useQueryClient()
  const [dialog, setDialog] = useState<Dialog>()
  const [copying, setCopying] = useState<number>()
  const [manualLink, setManualLink] = useState<string>()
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
  const confirm = useConfirmReservation(changes)
  const busy = confirm.isPending || create.isPending || edit.isPending || remove.isPending
  const error = confirm.error || create.error || edit.error || remove.error
  const row = dialog?.row
  const close = () => {
    confirm.reset()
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

  async function copyTicketLink(id: number) {
    setCopying(id)
    try {
      // Keep the signed ticket fragment, but use the site open in this browser.
      const { hash } = new URL(await getTicketLink(id), window.location.origin)
      const url = new URL('/ticket' + hash, window.location.origin).href
      try {
        await navigator.clipboard.writeText(url)
        toast.success(`Link do karte ${ticketId(id)} je kopiran.`)
      } catch {
        setManualLink(url)
      }
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCopying(undefined)
    }
  }

  const status = (r: AdminReservation) =>
    r.status === 'pending' && show.data && r.seats >= show.data.phone_confirmation_min_seats
      ? 'Čeka telefonsku potvrdu' : statusLabels[r.status]

  const rows = list.data?.filter(r => [ticketId(r.id), r.name, r.email, status(r)]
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
          <td className={r.status}>{status(r)}{r.status === 'pending' && ' do ' + deadline(r.expires_at)}</td>
          <td>
            {r.status === 'pending' && <button className="confirm-row" aria-label={'Potvrdite ' + ticketId(r.id)}
              onClick={() => setDialog({ mode: 'confirm', row: r })}><Check />Potvrdite</button>}
            {r.status === 'confirmed' && <button className="icon" title="Kopirajte link do karte"
              aria-label={'Kopirajte link do karte ' + ticketId(r.id)} disabled={copying !== undefined}
              aria-busy={copying === r.id} onClick={() => copyTicketLink(r.id)}><Link2 /></button>}
            <button className="icon" aria-label={'Izmenite ' + r.name} onClick={() => setDialog({ mode: 'edit', row: r })}><Pencil /></button>
            <button className="icon error" aria-label={'Obrišite ' + r.name} onClick={() => setDialog({ mode: 'delete', row: r })}><Trash2 /></button>
          </td>
        </tr>)}</tbody>
      </table>
    </div>
    {list.isError ? <button onClick={() => list.refetch()}>Učitajte ponovo</button> :
      !rows?.length && <p>{list.isPending ? 'Učitavanje…' : 'Nema pronađenih rezervacija.'}</p>}
    {manualLink && <Modal title="Link do karte" busy={false} close={() => setManualLink(undefined)}>
      <p>Automatsko kopiranje nije uspelo. Kopirajte link iz polja ispod.</p>
      <input aria-label="Link do karte" readOnly value={manualLink}
        onFocus={e => e.currentTarget.select()} onClick={e => e.currentTarget.select()} />
    </Modal>}
    {dialog && <Modal title={dialog.mode === 'confirm' ? 'Potvrda ' + ticketId(dialog.row.id)
      : dialog.mode === 'delete' ? 'Obrisati rezervaciju?' : row ? 'Izmenite ' + ticketId(row.id) : 'Nova rezervacija'}
      busy={busy} close={close}>
      {error && <p className="error" role="alert">{getErrorMessage(error)}</p>}
      {dialog.mode === 'confirm' ? <>
        <p><strong>{dialog.row.name}</strong> · Broj mesta: {dialog.row.seats}</p>
        <p>Poslaćemo link do karte na adresu <strong>{dialog.row.email}</strong>.</p>
        <button className="primary" disabled={busy}
          onClick={() => confirm.mutate({ reservationId: dialog.row.id })}>
          {busy ? 'Slanje…' : 'Potvrdite i pošaljite kartu'}
        </button>
      </> : dialog.mode === 'delete' ? <>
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
        {show.data && <small>Za {show.data.phone_confirmation_min_seats} ili više mesta gost poziva telefonom, a za manje rezervacije dobija link za potvrdu imejlom. Rok je {show.data.hold_minutes} minuta. Kada potvrdite rezervaciju, gost dobija kartu imejlom.</small>}
        <button className="primary" disabled={busy}>{busy ? 'Čuvanje…' : 'Sačuvajte rezervaciju'}</button>
      </Form>}
    </Modal>}
  </section>
}
