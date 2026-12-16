import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ROUTES } from './constants/routes'
import { Login } from './pages/Login'
import { Home } from './pages/Home'
import { TicketPage } from './pages/TicketPage'
import { Admin } from './pages/Admin'

const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  children: [
    { index: true, element: <Home /> },
    { path: 'ticket', element: <TicketPage /> },
    { path: ROUTES.LOGIN, element: <Login /> },
    { element: <ProtectedRoute />, children: [{ path: ROUTES.ADMIN, element: <Admin /> }] },
  ],
}, {
  path: '/privacy-policy',
  lazy: () => import('./pages/PrivacyPolicy'),
}])

export default function App() {
  return <RouterProvider router={router} />
}
