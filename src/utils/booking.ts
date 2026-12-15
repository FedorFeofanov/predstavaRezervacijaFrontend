import type { Booking } from '../api/generated'

export function bookingData(form: HTMLFormElement): Booking {
  const data = new FormData(form)
  return {
    name: String(data.get('name')).trim(),
    email: String(data.get('email')).trim(),
    seats: Number(data.get('seats')),
  }
}

export const seatCount = (n: number) => n + (n === 1 ? ' seat' : ' seats')
export const ticketId = (id: number) => '#' + String(id).padStart(3, '0')
export const deadline = (ms: number) => new Date(ms).toLocaleTimeString([], {
  hour: 'numeric', minute: '2-digit', second: '2-digit',
})
