import { Link, useNavigate } from 'react-router-dom'
import { useLogin } from '../api/generated'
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
    <h2>Box office sign in</h2>
    <form onSubmit={e => {
      e.preventDefault()
      const form = new FormData(e.currentTarget)
      login.mutate({ data: { nickname: String(form.get('nickname')), password: String(form.get('password')) } })
    }}>
      <label>Username<input required name="nickname" autoComplete="username" /></label>
      <label>Password<input required type="password" name="password" autoComplete="current-password" /></label>
      <button className="primary" disabled={login.isPending}>Sign in</button>
      <Link to="/">Back to reservations</Link>
    </form>
  </section>
}
