import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Booking } from '../api/generated'

export function BookingFields({ initial, max }: { initial?: Booking, max: number }) {
  const [seats, setSeats] = useState(String(initial?.seats ?? 1))
  return <>
    <label>Full name
      <input name="name" placeholder="Your full name" required pattern=".*\S.*" maxLength={100}
        defaultValue={initial?.name} autoComplete="name" />
    </label>
    <label>Email address
      <input name="email" type="email" placeholder="you@example.com" required maxLength={254}
        defaultValue={initial?.email} autoComplete="email" />
    </label>
    <div className="quantity">
      <label htmlFor="seats">Number of seats</label>
      <div className="stepper">
        <button type="button" aria-label="Remove a seat" disabled={+seats <= 1}
          onClick={() => setSeats(String(+seats - 1))}><Minus /></button>
        <input type="number" id="seats" name="seats" required value={seats} min={1} max={max}
          onChange={e => setSeats(e.target.value)} />
        <button type="button" aria-label="Add a seat" disabled={+seats >= max}
          onClick={() => setSeats(String(+seats + 1))}><Plus /></button>
      </div>
    </div>
  </>
}
