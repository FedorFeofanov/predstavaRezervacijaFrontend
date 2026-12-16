import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { CircleCheck, Download, Phone, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { getTicket, useConfirmTicket, type Show } from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { deadline, seatCount, ticketId } from '../utils/booking'

export function TicketPage() {
  const show = useOutletContext<Show>()
  const [saving, setSaving] = useState(false)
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
  async function saveTicket() {
    if (!data || !confirmed || saving) return
    setSaving(true)
    try {
      const { downloadTicket } = await import('../utils/ticketPdf')
      await downloadTicket(show, data)
    } catch {
      toast.error('Čuvanje karte nije uspelo. Pokušajte ponovo.')
    } finally {
      setSaving(false)
    }
  }
  const expired = data?.status === 'expired'
  const phone = data?.contact_phone
  if (data?.status === 'pending' && phone != null) {
    return <section className="paper result" role="status">
      <Phone />
      <h2>Potvrda telefonom</h2>
      <p>Čuvamo vam <strong>{seatCount(data.seats)}</strong> do <strong>{deadline(data.expires_at)}</strong>.</p>
      <p>Da biste potvrdili rezervaciju, pozovite nas pre isteka roka i navedite broj <strong>{ticketId(data.id)}</strong>.</p>
      {phone ? <a className="primary call" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
        <Phone />{phone}
      </a> : <p className="muted">Broj telefona još nije objavljen. Obratite se organizatoru.</p>}
      <p>Nakon potvrde, karta će se prikazati ovde i stići će vam imejlom.</p>
      <Link to="/">Nazad na rezervacije</Link>
    </section>
  }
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
        <button className="primary" onClick={saveTicket} disabled={saving}>
          <Download />{saving ? 'Čuvanje…' : 'Sačuvaj kartu'}
        </button>
      </> : <button className="primary" disabled={confirm.isPending}
        onClick={() => confirm.mutate({ data: { token } })}>
        {confirm.isPending ? 'Potvrđivanje…' : 'Potvrdite rezervaciju'}
      </button>}
    </>}
  </section>
}
