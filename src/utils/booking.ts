import type { Booking } from '../api/generated'

export function bookingData(form: HTMLFormElement): Booking {
  const data = new FormData(form)
  return {
    name: String(data.get('name')).trim(),
    email: String(data.get('email')).trim(),
    seats: Number(data.get('seats')),
  }
}

const plurals = new Intl.PluralRules('sr-Latn')
export const seatCount = (n: number) => n + (plurals.select(n) === 'one' ? ' mesto' : ' mesta')
export const availability = (n: number) => {
  if (!n) return 'Nema slobodnih mesta'
  if (plurals.select(n) === 'one') return n + ' slobodno mesto'
  const few = plurals.select(n) === 'few'
  return n + (few ? ' slobodna mesta' : ' slobodnih mesta')
}
export const ticketId = (id: number) => '#' + String(id).padStart(3, '0')
export const deadline = (ms: number) => new Date(ms).toLocaleTimeString('sr-Latn-RS', {
  hour: '2-digit', hour12: false, minute: '2-digit', second: '2-digit',
})
