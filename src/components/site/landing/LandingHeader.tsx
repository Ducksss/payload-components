import { SiteHeader } from '@/components/site/SiteHeader'

/* Reuses SiteHeader so the landing and inner routes share the same labels,
 * paths, visual identity, GitHub action, and accessible mobile menu. */
export function LandingHeader() {
  return <SiteHeader />
}
