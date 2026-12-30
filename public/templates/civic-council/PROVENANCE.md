# Marleford District Council (civic-council) — asset provenance

Marleford District Council is a fictional local authority built as a **Concept
preview**. It is not a real council. The district of Marleford, the villages
(Netherfield, Combe Ash, Priors Halt, Whitmoor), the river Marle, every
street, ward, councillor, meeting, service, notice, and figure on the site are
invented and illustrative. Nothing on this concept is guidance from any real
authority.

There are **no currency amounts anywhere** in this concept. Money is discussed
the way a council's own letters do: bands set each March and looked up by
street, charges "listed on the booking page", help that is "means checked —
ask us".

## Authorities, deliberately absent

No real statute, regulator, ombudsman, national scheme, or government body is
named or invented anywhere on this concept. Obligations are stated as council
policy ("this is council policy, minuted"). Elected members are listed by ward
only — no political party is named or implied. Emergency guidance stays
generic ("contact your local emergency number") and never names a real
emergency service or number. The design is GOV.UK-adjacent in discipline only;
no real government identity, typeface, crest, or colour is imitated — the
crest is an original sun and river mark.

## Phone numbers and email

The one phone number — `01632 960 700` — sits inside the `01632 96xxxx` range
reserved for fictional use. Email addresses use the reserved `.example`
top-level domain (`hello@marleford.example`, `report@marleford.example`,
`clerk@marleford.example`).

## Runtime assets

[Marleford](./marleford.svg) is a 900 × 540 original SVG drawn for this
concept and distributed under the repository's MIT license. Bridge Street
crosses the River Marle beneath the clock tower of the Guildhall. The hills,
houses and riverside trees are an imagined landscape. The illustration is
decorative and contains no service information.

The three accompanying illustrations are original 600 × 360 SVG files under the same MIT license.

- [`services.svg`](./services.svg) — A collection lorry on its route through the valley.
- [`report.svg`](./report.svg) — Temporary barriers, warning lights and traffic cones during street repairs.
- [`contact.svg`](./contact.svg) — A letter from the Guildhall in a bright orange envelope.

The sun and river mark and the coloured bins are drawn with scoped CSS. The
notice index and meeting schedule use numbered rows. The ward directory
identifies members by name and ward only, without portraits. The fonts are
provided by the site's existing font stack. The preview loads no remote assets.

## Generated posters

`public/templates/civic-council/posters/*.jpg` are **build artifacts** —
deterministic screenshots produced by `tools/templates/capture.ts`
(`pnpm templates:capture`) from this repository's own preview routes at the
template's current `revision`. They are screenshots of this repository's
rendered output and carry the repository license. Regenerate them whenever the
concept's visual direction changes, and bump `revision` in the same change.
