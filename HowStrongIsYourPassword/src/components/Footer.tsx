import logo from '../assets/brain-maze-logo.png'

export function Footer() {
  return (
    <footer className="mt-8 border-t border-line py-10 text-sm text-muted">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <img src={logo} alt="The Brain Maze" width={813} height={222} className="h-8 w-auto self-start" />
        <p className="max-w-md">
          Everything runs in your browser. Nothing you type is sent, saved or logged. Strength estimates by{' '}
          <a href="https://github.com/zxcvbn-ts/zxcvbn" target="_blank" rel="noreferrer noopener" className="font-semibold text-navy underline underline-offset-4">
            zxcvbn-ts
          </a>
          ; all times and simulations are educational estimates.
        </p>
      </div>
    </footer>
  )
}
