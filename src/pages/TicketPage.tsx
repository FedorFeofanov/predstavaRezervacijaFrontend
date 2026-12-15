import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router-dom'
import { CircleCheck, Printer, Ticket } from 'lucide-react'
import { getTicket, useConfirmTicket } from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { deadline, seatCount, ticketId } from '../utils/booking'

export function TicketPage() {
  const token = useLocation().hash.slice(1)
  const cache = useQueryClient()
  const queryKey = ['ticket', token]
  const { data, error } = useQuery({
    queryKey, queryFn: () => getTicket({ token }), enabled: !!token,
    refetchOnWindowFocus: true,
    refetchInterval: query => query.state.data?.status === 'pending' ? 5000 : false,
  })
  const confirm = useConfirmTicket({ mutation: {
    onSuccess: async ticket => {
      await cache.cancelQueries({ queryKey })
      cache.setQueryData(queryKey, ticket)
    },
    onError: () => cache.invalidateQueries({ queryKey }),
  } })

  const confirmed = data?.status === 'confirmed'
  const expired = data?.status === 'expired'
  return <section className="paper result">
    {error || !token || expired ? <>
      <h2>{expired ? 'Hold expired' : 'Ticket unavailable'}</h2>
      <p>{expired ? 'Your seats have been released.' : error ? getErrorMessage(error) : 'Open the original link in your email.'}</p>
      <Link to="/">Back to reservations</Link>
    </> : !data ? 'Loading ticket…' : <>
      {confirmed ? <CircleCheck /> : <Ticket />}
      <h2>{confirmed ? 'Your ticket' : 'Confirm your seats'}</h2>
      <p>{confirmed ? 'Reservation confirmed' : 'Confirm by ' + deadline(data.expires_at)}</p>
      <hr />
      <h3>{data.name}</h3>
      <p className="stub">{ticketId(data.id)} · {seatCount(data.seats)}</p>
      {confirmed ? <>
        <p>Show this ticket at the door. You can reopen it from your email.</p>
        <button className="primary" onClick={() => window.print()}><Printer />Print ticket</button>
      </> : <button className="primary" disabled={confirm.isPending}
        onClick={() => confirm.mutate({ data: { token } })}>
        {confirm.isPending ? 'Confirming…' : 'Confirm reservation'}
      </button>}
    </>}
  </section>
}
