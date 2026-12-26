# Vendored fonts

TrueType files read from disk, never fetched, so the pictures drawn with them
stay deterministic and the CI release gate never depends on a network font
request.

| File                         | Family                      | Use                                                                 |
| ---------------------------- | --------------------------- | ------------------------------------------------------------------- |
| `HostGrotesk-SemiBold.ttf`   | Host Grotesk 600            | Every share picture (`src/lib/share-card.tsx`): wordmark and titles |
| `HostGrotesk-Medium.ttf`     | Host Grotesk 500            | Every share picture: descriptions and labels                        |
| `Geist-Regular.ttf`          | Geist 400                   | Blog covers and figures (`tools/blog`)                              |
| `Geist-Bold.ttf`             | Geist 700                   | Blog covers and figures                                             |
| `GeistMono-Regular.ttf`      | Geist Mono 400              | Blog covers and figures                                             |
| `GeistMono-Medium.ttf`       | Geist Mono 500              | Unused since the share pictures moved to Host Grotesk               |
| `InstrumentSerif-Italic.ttf` | Instrument Serif 400 italic | Blog covers                                                         |

## Characters a share picture can set

Every character must exist in the Host Grotesk files. next/og silently tries to
**network-fetch** a font for any missing one (e.g. `✓`), which breaks the
deterministic build. The files are Host Grotesk's Latin subset: accents, curly
quotes, dashes and `·`, but not `→`, `✓`, `⌘` or emoji. Pictures set each page's
frontmatter `title` and `description`, so the rule covers docs and blog
frontmatter too; `tests/int/share-card.int.spec.tsx` checks it.

## Where the Host Grotesk files come from

They are the variable font `next/font` serves the landing, fixed at one weight
each with kerning removed. Satori measures a word without kerning but draws it
with kerning, so at title size the kerned font left a wider gap after "Payload"
than after "CMS".

This is a `_`-prefixed private folder, so Next.js excludes it from routing.

## Licenses

- **Geist** — © Vercel, SIL Open Font License 1.1. Full text in `Geist-LICENSE.txt`.
- **Host Grotesk** — © The Host Grotesk Project Authors, SIL Open Font License
  1.1. Full text in `HostGrotesk-LICENSE.txt`.
- **Instrument Serif** — © Rodrigo Fuenzalida, SIL Open Font License 1.1
  (https://fonts.google.com/specimen/Instrument+Serif).
