import { Outlet, useLocation } from 'react-router-dom'
import { useGetShow } from '../api/generated'

export function Layout() {
  const { pathname } = useLocation()
  const admin = pathname.startsWith('/admin')
  const { data, isError, refetch } = useGetShow({ query: {
    refetchInterval: 15000, refetchOnWindowFocus: true, enabled: !admin,
  } })

  if (admin) return <main className="admin-shell"><Outlet /></main>
  const content = data ? <Outlet context={data} /> : <div className="paper" role="status">
    {isError ? <><p>Nismo uspeli da učitamo podatke o predstavi.</p><button onClick={() => refetch()}>Pokušajte ponovo</button></> : 'Učitavanje predstave…'}
  </div>

  return (
    <main className="reservation-page">
      <h1 className="event-poster">
        <picture>
          <source media="(max-width: 820px)" srcSet="/poster-mobile.png" width="968" height="1107" />
          <img src="/poster-desktop.png" width="1022" height="1536" fetchPriority="high"
            alt="Deda Mraz protiv brze pošte — humanitarna predstava učenika Gimnazije Smart za decu iz Bariča. Utorak, 22. decembar u 16 časova, amfiteatar SPENS-a, prvi sprat. Ulaznica je novogodišnji paketić sa slatkišima i igračkom. Uzrast 3+." />
        </picture>
      </h1>
      <div className="desk">{content}</div>
    </main>
  )
}
