import type { ComponentType, ReactNode } from 'react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { AgencyStudioShell } from './agency-studio/Shell'
import { ArchitectureOfficeShell } from './architecture-office/Shell'
import { CeramicsShopShell } from './ceramics-shop/Shell'
import { CinemaProgramShell } from './cinema-program/Shell'
import { CivicCouncilShell } from './civic-council/Shell'
import { ClassicGarageShell } from './classic-garage/Shell'
import { CommerceBrandShell } from './commerce-brand/Shell'
import { DeveloperToolsShell } from './developer-tools/Shell'
import { EditorialMagazineShell } from './editorial-magazine/Shell'
import { EducationCourseShell } from './education-course/Shell'
import { EventConferenceShell } from './event-conference/Shell'
import { FashionLabelShell } from './fashion-label/Shell'
import { FintechTrustShell } from './fintech-trust/Shell'
import { FloralStudioShell } from './floral-studio/Shell'
import { HealthcareClinicShell } from './healthcare-clinic/Shell'
import { HotelRetreatShell } from './hotel-retreat/Shell'
import { MarketplaceWholesaleShell } from './marketplace-wholesale/Shell'
import { MusicArtistShell } from './music-artist/Shell'
import { NonprofitCauseShell } from './nonprofit-cause/Shell'
import { OutdoorAdventureShell } from './outdoor-adventure/Shell'
import { PetCareShell } from './pet-care/Shell'
import { PortfolioSoloShell } from './portfolio-solo/Shell'
import { RealEstateListingShell } from './real-estate-listing/Shell'
import { RecipeJournalShell } from './recipe-journal/Shell'
import { RestaurantBistroShell } from './restaurant-bistro/Shell'
import { RunningClubShell } from './running-club/Shell'
import { SaasLaunchShell } from './saas-launch/Shell'
import { SurfSchoolShell } from './surf-school/Shell'
import { TradeServiceShell } from './trade-service/Shell'
import { TypeFoundryShell } from './type-foundry/Shell'

/* Maps a template slug to its owned shell — the fictional site's real header,
 * internal navigation, footer, and scoped theme root. Shells receive the page's
 * active path ('' = home) and render the composed visual canvas as children. */

export type TemplateShellProps = {
  activePath: string
  children: ReactNode
  template: TemplateShowcase
}

export const templateShellsBySlug: Record<string, ComponentType<TemplateShellProps>> = {
  'agency-studio': AgencyStudioShell,
  'architecture-office': ArchitectureOfficeShell,
  'ceramics-shop': CeramicsShopShell,
  'cinema-program': CinemaProgramShell,
  'civic-council': CivicCouncilShell,
  'classic-garage': ClassicGarageShell,
  'commerce-brand': CommerceBrandShell,
  'developer-tools': DeveloperToolsShell,
  'editorial-magazine': EditorialMagazineShell,
  'education-course': EducationCourseShell,
  'event-conference': EventConferenceShell,
  'fashion-label': FashionLabelShell,
  'fintech-trust': FintechTrustShell,
  'floral-studio': FloralStudioShell,
  'healthcare-clinic': HealthcareClinicShell,
  'hotel-retreat': HotelRetreatShell,
  'marketplace-wholesale': MarketplaceWholesaleShell,
  'music-artist': MusicArtistShell,
  'nonprofit-cause': NonprofitCauseShell,
  'outdoor-adventure': OutdoorAdventureShell,
  'pet-care': PetCareShell,
  'portfolio-solo': PortfolioSoloShell,
  'real-estate-listing': RealEstateListingShell,
  'recipe-journal': RecipeJournalShell,
  'restaurant-bistro': RestaurantBistroShell,
  'running-club': RunningClubShell,
  'saas-launch': SaasLaunchShell,
  'surf-school': SurfSchoolShell,
  'trade-service': TradeServiceShell,
  'type-foundry': TypeFoundryShell,
}
