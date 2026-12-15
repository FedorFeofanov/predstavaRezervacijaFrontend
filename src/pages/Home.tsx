import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Clock3, MailCheck } from 'lucide-react'
import { getGetShowQueryKey, useReserve, type Booking, type Show } from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { BookingFields } from '../components/BookingFields'
import { Modal } from '../components/Modal'
import { bookingData, deadline, seatCount } from '../utils/booking'

export function Home() {
  const { available, hold_minutes, title } = useOutletContext<Show>()
  const cache = useQueryClient()
  const [draft, setDraft] = useState<Booking>()
  const reserve = useReserve({ mutation: {
    onSettled: () => { void cache.invalidateQueries({ queryKey: getGetShowQueryKey() }) },
  } })
  const close = () => { reserve.reset(); setDraft(undefined) }

  if (reserve.data && draft) return <section className="paper result" role="status">
    <MailCheck />
    <h2>Check your email</h2>
    <p>We sent a link to <strong>{draft.email}</strong>.</p>
    <p>Open “Get your ticket” and confirm your {seatCount(draft.seats)} by <strong>{deadline(reserve.data.expires_at)}</strong>.</p>
    <p className="muted">If you don’t see the email, check your spam folder.</p>
    <button className="link" onClick={close}>Back to reservations</button>
  </section>

  return <section className="paper booking">
    <h2>Reserve your seats</h2>
    <div className={'availability' + (!available ? ' sold' : '')} role="status">
      {available ? seatCount(available) + ' available' : 'No seats available'}
    </div>
    <form onSubmit={e => { e.preventDefault(); setDraft(bookingData(e.currentTarget)) }}>
      <BookingFields max={available} />
      <button className="primary" disabled={!available}>Reserve seats<ArrowRight /></button>
    </form>
    <div className="note"><Clock3 />Seats are held for {hold_minutes} minutes</div>
    {draft && <Modal title="Confirm seat count" busy={reserve.isPending} close={close}>
      <p>Hold <strong>{seatCount(draft.seats)}</strong> for <strong>{title}</strong>?</p>
      <p>We’ll send a link to <strong>{draft.email}</strong>. You’ll have {hold_minutes} minutes to confirm your reservation.</p>
      {reserve.error && <p className="error" role="alert">{getErrorMessage(reserve.error)}</p>}
      {available < draft.seats && <p className="error">Only {seatCount(available)} available. Edit your selection.</p>}
      <div className="actions">
        <button className="secondary" disabled={reserve.isPending} onClick={close}>Edit</button>
        <button className="primary" disabled={reserve.isPending || available < draft.seats}
          onClick={() => reserve.mutate({ data: draft })}>{reserve.isPending ? 'Sending…' : 'Send email'}</button>
      </div>
    </Modal>}
  </section>
}
