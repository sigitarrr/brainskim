import { logoSkim, maskot, type Pose } from '@/lib/maskot'

export function Skim({ pose, className = '' }: { pose: Pose; className?: string }) {
  return <span className={`skim ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: maskot(pose) }} />
}

export function Logo() {
  return <span className="logo-skim" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logoSkim() }} />
}
