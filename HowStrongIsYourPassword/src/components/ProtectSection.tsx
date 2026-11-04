import { Layers, ScanFace, Smartphone, Vault } from 'lucide-react'
import { Section } from './ui/Section'

const CARDS = [
  {
    icon: Layers,
    title: 'Unique passwords',
    text: 'Use a different password for every account, so one breach stays at one site.',
  },
  {
    icon: Vault,
    title: 'Password manager',
    text: 'It creates long random passwords, remembers them, and only fills them in on the real website.',
  },
  {
    icon: Smartphone,
    title: 'Multifactor login',
    text: 'A second step, like an authenticator app or security key, stops a stolen password from being enough.',
  },
  {
    icon: ScanFace,
    title: 'Passkeys',
    text: 'Where available, passkeys replace passwords with a key on your device. Nothing to guess, reuse or phish.',
  },
]

export function ProtectSection() {
  return (
    <Section id="protect" title="Protect your digital life" intro="Four habits that matter more than any single clever password.">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="card flex flex-col p-5">
            <span className="grid size-11 place-items-center rounded-xl bg-coral">
              <Icon className="size-6 text-navy" aria-hidden="true" strokeWidth={2} />
            </span>
            <h3 className="mt-4 text-2xl text-navy">{title}</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
