import { Link, useNavigate } from 'react-router-dom'
import { useLogin } from '../api/generated'
import { Form } from '../components/Form'
import { tokenStorage } from '../utils/token'
import { ROUTES } from '../constants/routes'

export function Login() {
  const navigate = useNavigate()
  const login = useLogin({ mutation: {
    onSuccess: ({ token }) => {
      tokenStorage.set(token)
      navigate(ROUTES.ADMIN, { replace: true })
    },
  } })
  return <section className="paper login">
    <h2>Prijava administratora</h2>
    <Form onSubmit={e => {
      e.preventDefault()
      const form = new FormData(e.currentTarget)
      login.mutate({ data: { nickname: String(form.get('nickname')), password: String(form.get('password')) } })
    }}>
      <label>Korisničko ime<input required name="nickname" autoComplete="username" /></label>
      <label>Lozinka<input required type="password" name="password" autoComplete="current-password" /></label>
      <button className="primary" disabled={login.isPending}>Prijavite se</button>
      <Link to="/">Nazad na rezervacije</Link>
    </Form>
  </section>
}
