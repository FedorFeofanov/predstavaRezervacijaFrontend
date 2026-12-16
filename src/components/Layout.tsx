import { Outlet, useLocation } from 'react-router-dom'
import { CalendarDays, MapPin } from 'lucide-react'
import { useGetShow } from '../api/generated'

export function Layout() {
  const admin = useLocation().pathname.startsWith('/admin')
  const { data, isError, refetch } = useGetShow({ query: {
    refetchInterval: 15000, refetchOnWindowFocus: true, enabled: !admin,
  } })

  if (admin) return <main className="admin-shell"><Outlet /></main>
  if (!data) return <main className="center"><div className="paper">
    {isError ? <><p>Nismo uspeli da učitamo podatke o predstavi.</p><button onClick={() => refetch()}>Pokušajte ponovo</button></> : 'Učitavanje predstave…'}
  </div></main>

  const words = data.title.trim().split(/\s+/)
  const last = words.length > 1 ? words.pop() : null
  return (
    <main className="stage">
      <section className="poster">
        <div className="brand">
          <img src="/favicon.svg" width="37" height="40" alt="" />
          {data.theatre}
        </div>
        <div className="show">
          <div className="eyebrow">Gimnazija Smart</div>
          <h1 className={data.title.length > 18 ? 'long-title' : ''}>
            {words.join(' ')}{last && <> <em>{last}</em></>}
          </h1>
          <div className="details">
            <span><CalendarDays />{data.date} <span className="sep">·</span> {data.time}</span>
            <span><MapPin />{data.venue}</span>
          </div>
        </div>
      </section>
      <div className="desk"><Outlet context={data} /></div>
    </main>
  )
}
