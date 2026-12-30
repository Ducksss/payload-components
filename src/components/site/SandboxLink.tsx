import { ArrowUpRight } from 'lucide-react'

export function SandboxLink({ className }: { className: string }) {
  return (
    <a
      href="https://sandbox.payload-components.xyz"
      className={className}
      target="_blank"
      rel="noreferrer"
    >
      Sandbox
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </a>
  )
}
