import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, type ChangeEvent } from 'react'
import { cn } from '../../lib/cn'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  revealed: boolean
  onToggleReveal: () => void
  placeholder?: string
  size?: 'xl' | 'lg'
  describedBy?: string
  accent?: string
}

/**
 * A text field for FICTIONAL example passwords.
 * - autocomplete/autocorrect/spellcheck disabled so nothing is suggested, saved or sent to a spellchecker
 * - password-manager hints (1Password, LastPass, Bitwarden) ask managers to ignore it
 * - no <form> and no name attribute, so nothing can be submitted
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { id, label, value, onChange, revealed, onToggleReveal, placeholder, size = 'xl', describedBy, accent },
  ref,
) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        type={revealed ? 'text' : 'password'}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-describedby={describedBy}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={128}
        data-1p-ignore="true"
        data-lpignore="true"
        data-bwignore="true"
        data-form-type="other"
        className={cn(
          'mono-secret w-full rounded-xl border-2 border-line-strong bg-paper pr-14 text-navy placeholder:text-faint transition-[border-color,box-shadow] duration-200 outline-none',
          'focus:border-navy focus:shadow-[0_0_0_4px_rgb(36_48_86_/_0.08)]',
          size === 'xl' ? 'min-h-16 px-5 text-xl sm:text-2xl' : 'min-h-14 px-4 text-lg',
        )}
        style={{ borderColor: accent ?? undefined }}
      />
      <button
        type="button"
        onClick={onToggleReveal}
        aria-pressed={revealed}
        aria-label={revealed ? 'Hide password' : 'Show password'}
        aria-controls={id}
        className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-navy"
      >
        {revealed ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
      </button>
    </div>
  )
})
