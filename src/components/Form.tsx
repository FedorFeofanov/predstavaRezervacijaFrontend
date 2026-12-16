import type { ComponentProps } from 'react'
import { fieldErrors } from '../api/errors'

// Use native constraints but show Serbian messages regardless of browser language.
export function Form({ onSubmit, ...props }: ComponentProps<'form'>) {
  return <form {...props} noValidate onSubmit={event => {
    const input = event.currentTarget.querySelector<HTMLInputElement>('input:invalid')
    if (!input) return onSubmit?.(event)

    event.preventDefault()
    const message = input.name === 'seats'
      ? `Unesite ceo broj od 1 do ${input.max}.`
      : fieldErrors[input.name] ?? 'Proverite unete podatke.'
    input.setCustomValidity(message)
    input.reportValidity()
    input.setCustomValidity('')
  }} />
}
