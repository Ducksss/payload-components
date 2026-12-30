import type { ComponentType, ReactNode } from 'react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { AgencyStudioShell } from './agency-studio/Shell'
import { ArchitectureOfficeShell } from './architecture-office/Shell'
import { CeramicsShopShell } from './ceramics-shop/Shell'
import { CinemaProgramShell } from './cinema-program/Shell'
import { CivicCouncilShell } from './civic-council/Shell'
import { ClassicGarageShell } from './classic-garage/Shell'
import { CommerceBrandShell } from './commerce-brand/Shell'
import { DanceStudioShell } from './dance-studio/Shell'
import { DeveloperToolsShell } from './developer-tools/Shell'
import { EditorialMagazineShell } from './editorial-magazine/Shell'
import { EducationCourseShell } from './education-course/Shell'
import { EventConferenceShell } from './event-conference/Shell'
import { FashionLabelShell } from './fashion-label/Shell'
import { FintechTrustShell } from './fintech-trust/Shell'
import { FloralStudioShell } from './floral-studio/Shell'
import { GelatoShopShell } from './gelato-shop/Shell'
import { HealthcareClinicShell } from './healthcare-clinic/Shell'
import { HotelRetreatShell } from './hotel-retreat/Shell'
import { MarketplaceWholesaleShell } from './marketplace-wholesale/Shell'
import { MusicArtistShell } from './music-artist/Shell'
import { NonprofitCauseShell } from './nonprofit-cause/Shell'
import { OutdoorAdventureShell } from './outdoor-adventure/Shell'
import { PetCareShell } from './pet-care/Shell'
import { PlanetariumShowShell } from './planetarium-show/Shell'
import { PortfolioSoloShell } from './portfolio-solo/Shell'
import { RailJourneyShell } from './rail-journey/Shell'
import { RealEstateListingShell } from './real-estate-listing/Shell'
import { RecipeJournalShell } from './recipe-journal/Shell'
import { RestaurantBistroShell } from './restaurant-bistro/Shell'
import { RunningClubShell } from './running-club/Shell'
import { SaasLaunchShell } from './saas-launch/Shell'
import { SurfSchoolShell } from './surf-school/Shell'
import { TradeServiceShell } from './trade-service/Shell'
import { TypeFoundryShell } from './type-foundry/Shell'
import { WatchAtelierShell } from './watch-atelier/Shell'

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
  'dance-studio': DanceStudioShell,
  'developer-tools': DeveloperToolsShell,
  'editorial-magazine': EditorialMagazineShell,
  'education-course': EducationCourseShell,
  'event-conference': EventConferenceShell,
  'fashion-label': FashionLabelShell,
  'fintech-trust': FintechTrustShell,
  'floral-studio': FloralStudioShell,
  'gelato-shop': GelatoShopShell,
  'healthcare-clinic': HealthcareClinicShell,
  'hotel-retreat': HotelRetreatShell,
  'marketplace-wholesale': MarketplaceWholesaleShell,
  'music-artist': MusicArtistShell,
  'nonprofit-cause': NonprofitCauseShell,
  'outdoor-adventure': OutdoorAdventureShell,
  'pet-care': PetCareShell,
  'planetarium-show': PlanetariumShowShell,
  'portfolio-solo': PortfolioSoloShell,
  'rail-journey': RailJourneyShell,
  'real-estate-listing': RealEstateListingShell,
  'recipe-journal': RecipeJournalShell,
  'restaurant-bistro': RestaurantBistroShell,
  'running-club': RunningClubShell,
  'saas-launch': SaasLaunchShell,
  'surf-school': SurfSchoolShell,
  'trade-service': TradeServiceShell,
  'type-foundry': TypeFoundryShell,
  'watch-atelier': WatchAtelierShell,
}
