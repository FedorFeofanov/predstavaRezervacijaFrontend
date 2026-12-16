import { isAxiosError } from 'axios'

const fallback = 'Došlo je do greške. Pokušajte ponovo.'

export const fieldErrors: Record<string, string> = {
  name: 'Unesite ime i prezime.',
  email: 'Unesite ispravnu imejl adresu.',
  seats: 'Unesite važeći broj mesta.',
  nickname: 'Unesite korisničko ime.',
  password: 'Unesite lozinku.',
  token: 'Link do karte nije ispravan. Otvorite link iz imejla.',
}

export function getErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return fallback
  if (!error.response) return 'Veza sa serverom nije uspostavljena. Pokušajte ponovo.'

  const detail = error.response.data?.detail
  if (Array.isArray(detail)) {
    return detail.map(d => fieldErrors[d.loc?.at(-1)] ?? 'Proverite unete podatke.').join(' ')
  }
  return typeof detail === 'string' ? detail : fallback
}
