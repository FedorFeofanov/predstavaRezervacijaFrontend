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
      <h2>{expired ? 'Rok za potvrdu je istekao' : 'Karta nije dostupna'}</h2>
      <p>{expired ? 'Mesta su ponovo dostupna za rezervaciju.' : error ? getErrorMessage(error) : 'Otvorite link iz imejla koji smo vam poslali.'}</p>
      <Link to="/">Nazad na rezervacije</Link>
    </> : !data ? 'Učitavanje karte…' : <>
      {confirmed ? <CircleCheck /> : <Ticket />}
      <h2>{confirmed ? 'Vaša karta' : 'Potvrdite rezervaciju'}</h2>
      <p>{confirmed ? 'Rezervacija je potvrđena' : 'Potvrdite do ' + deadline(data.expires_at)}</p>
      <hr />
      <h3>{data.name}</h3>
      <p className="stub">{ticketId(data.id)} · {seatCount(data.seats)}</p>
      {confirmed ? <>
        <p>Pokažite kartu na ulazu. Možete je ponovo otvoriti putem linka iz imejla.</p>
        <button className="primary" onClick={() => window.print()}><Printer />Odštampajte kartu</button>
      </> : <button className="primary" disabled={confirm.isPending}
        onClick={() => confirm.mutate({ data: { token } })}>
        {confirm.isPending ? 'Potvrđivanje…' : 'Potvrdite rezervaciju'}
      </button>}
    </>}
  </section>
}
