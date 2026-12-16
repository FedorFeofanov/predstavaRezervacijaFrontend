import { useState } from 'react'
import { Navigate, useOutletContext } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Armchair, ArrowRight, Clock3, MailCheck } from 'lucide-react'
import { getGetShowQueryKey, useReserve, type Booking, type Show } from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { Form } from '../components/Form'
import { BookingFields } from '../components/BookingFields'
import { Modal } from '../components/Modal'
import { availability, bookingData, deadline, seatCount } from '../utils/booking'

export function Home() {
  const { available, hold_minutes, title, phone_confirmation_min_seats } = useOutletContext<Show>()
  const cache = useQueryClient()
  const [draft, setDraft] = useState<Booking>()
  const reserve = useReserve({ mutation: {
    onSettled: () => { void cache.invalidateQueries({ queryKey: getGetShowQueryKey() }) },
  } })
  const close = () => { reserve.reset(); setDraft(undefined) }

  const byPhone = draft && draft.seats >= phone_confirmation_min_seats
  if (reserve.data?.phone_ticket_token) {
    return <Navigate replace to={'/ticket#' + reserve.data.phone_ticket_token} />
  }

  const { contact_email: email, contact_phone: phone } = reserve.data ?? {}
  if (reserve.data && draft) return <section className="paper result" role="status">
    <MailCheck />
    <h2>Proverite imejl</h2>
    <p>Poslali smo link na adresu <strong>{draft.email}</strong>.</p>
    <p>Kliknite na „Preuzmite kartu“ i potvrdite rezervaciju za {seatCount(draft.seats)} do <strong>{deadline(reserve.data.expires_at)}</strong>.</p>
    <p className="muted">Proverite i folder sa neželjenom poštom.</p>
    {(email || phone) && <div className="booking-contact">
      <p>Nije vam stigao imejl? Kontaktirajte nas.</p>
      {email && <div>Imejl: <a href={`mailto:${email}`}>{email}</a></div>}
      {phone && <div>Telefon: <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></div>}
    </div>}
    <button className="link" onClick={close}>Nazad na rezervacije</button>
  </section>

  if (!available && !reserve.isPending) {
    // Discard an open confirmation dialog so it won't reappear when a hold expires.
    if (draft) setDraft(undefined)
    return <section className="paper result" role="status">
      <Armchair aria-hidden="true" />
      <h2>Sva mesta su zauzeta</h2>
    </section>
  }

  return <section className="paper booking">
    <h2>Rezervacija mesta</h2>
    <div className="availability" role="status">
      {availability(available)}
    </div>
    <Form onSubmit={e => { e.preventDefault(); setDraft(bookingData(e.currentTarget)) }}>
      <BookingFields max={available} />
      <button className="primary" disabled={!available}>Rezervišite mesta<ArrowRight /></button>
    </Form>
    <div className="note"><Clock3 />Mesta čuvamo {hold_minutes} minuta</div>
    {draft && <Modal title="Potvrdite broj mesta" busy={reserve.isPending} close={close}>
      <p>Želite li da rezervišete <strong>{seatCount(draft.seats)}</strong> za predstavu <strong>„{title}“</strong>?</p>
      {byPhone ? <p>Za {phone_confirmation_min_seats} ili više mesta potrebna je telefonska potvrda u roku od {hold_minutes} minuta. Kartu ćemo poslati na adresu <strong>{draft.email}</strong> nakon potvrde.</p>
        : <p>Poslaćemo link na adresu <strong>{draft.email}</strong>. Imate {hold_minutes} minuta da potvrdite rezervaciju.</p>}
      {reserve.error && <p className="error" role="alert">{getErrorMessage(reserve.error)}</p>}
      {available < draft.seats && <p className="error">{availability(available)}. Izmenite broj mesta.</p>}
      <div className="actions">
        <button className="secondary" disabled={reserve.isPending} onClick={close}>Izmenite</button>
        <button className="primary" disabled={reserve.isPending || available < draft.seats}
          onClick={() => reserve.mutate({ data: draft })}>{reserve.isPending ? 'Obrada…' : byPhone ? 'Rezervišite mesta' : 'Pošaljite imejl'}</button>
      </div>
    </Modal>}
  </section>
}
