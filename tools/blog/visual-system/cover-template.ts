// The illustrations are drawn in the 1200 × 630 cover coordinate system. No browser,
// fonts or live UI captures are needed to reproduce a cover.
const palettes = {
  jade: ['#062b32', '#08625e', '#0d9484', '#65ceb0', '#fceeb4', '#ff702c'],
  cobalt: ['#101d4c', '#193ba3', '#2967df', '#80b9fe', '#ffeabe', '#ff6336'],
  ember: ['#39162a', '#94202a', '#e54327', '#ff9562', '#ffe2a5', '#ffbf37'],
  iris: ['#221840', '#4d3193', '#8764df', '#bfa7f6', '#ffe5cb', '#ff663d'],
  marine: ['#062436', '#07547d', '#098fb3', '#6fd7e3', '#faffd2', '#ff5936'],
  ochre: ['#361d2a', '#87342d', '#d66329', '#ffb733', '#fff2ba', '#ff4824'],
} as const

type Palette = (typeof palettes)[keyof typeof palettes]
const paper = '#fff8df'
const path = (fill: string, d: string) => `<path fill="${fill}" fill-rule="evenodd" d="${d}"/>`
const disc = (fill: string, x: number, y: number, r: number) =>
  `<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`
const group = (transform: string, drawing: string) => `<g transform="${transform}">${drawing}</g>`
const repeat = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('')
const gradient = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}" x2="0" y2="100%">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`

const birds = (x: number, y: number, scale = 1) =>
  group(
    `translate(${x} ${y}) scale(${scale})`,
    [
      [0, 0, 1],
      [62, -28, 0.7],
      [110, -14, 0.45],
      [-42, 35, 0.48],
      [52, 32, 0.32],
    ]
      .map(([dx, dy, s]) =>
        group(
          `translate(${dx} ${dy}) scale(${s})`,
          path(paper, 'M-27 -10 Q-7 -9 0 0 Q7 -16 29 -18 Q8 -11 1 8 Q-6 -4 -27 -10'),
        ),
      )
      .join(''),
  )

// Overlapping ridges leave the horizon lighter than the silhouettes in front.
function valley([, shadow, mid, light]: Palette) {
  return `<g opacity=".46">${path(light, 'M0 196 224 294 335 271 403 308 449 290 591 353 782 238 864 271 997 154 1040 196 1200 111V660H0Z')}</g>
  <g opacity=".55">${path(mid, 'M0 270 98 213 267 322 325 311 532 396 756 355 969 241 1049 274 1200 158V660H0Z')}</g>
  ${path('url(#haze)', 'M0 206 264 364 367 353 650 455 940 345 1200 293V660H0Z')}
  ${path(mid, 'M0 306 203 383 460 440 621 507 829 396 1035 361 1200 277V660H0Z')}
  ${path(shadow, 'M0 332 223 434 508 516 738 630H0ZM1200 340 911 437 663 540 562 630H1200Z')}`
}

function cypress(x: number, y: number, h: number, ink: string) {
  return group(
    `translate(${x} ${y}) scale(${h / 100})`,
    path(ink, 'M-2 0V-13Q-16 -17 0 -100Q16 -17 2 -13V0Z'),
  )
}

// Extrude the two numerals using their own contours so there is no dependency
// on the fonts installed on the build machine.
function numeral(d: string, x: number, y: number, side: string, face: string) {
  return group(
    `translate(${x} ${y})`,
    repeat(42, (i) => group(`translate(${i - 42} ${(42 - i) * 0.43})`, path(side, d))) +
      path(face, d),
  )
}

function crossing(p: Palette) {
  const [ink, shadow, mid] = p
  const three =
    'M8 0H201V49L143 106C191 111 218 137 218 178C218 231 176 265 109 265C42 265 2 233 0 178H67Q70 208 110 208C136 208 149 196 149 176Q149 144 104 144H69V103L118 55H8Z'
  const four = 'M120 0H210V157H244V212H210V268H144V212H0V160ZM144 61 73 157H144Z'
  return (
    drawSky(612, 236, 145) +
    valley(p) +
    birds(430, 116, 0.74) +
    birds(1052, 72, 0.41) +
    path(ink, 'M0 435H441V640H0ZM730 320H1200V640H730Z') +
    path(shadow, 'M441 435L482 456V640H441ZM730 320L776 341V640H730Z') +
    path(mid, 'M0 435L56 409H384L441 435ZM730 320L788 294H1200V320Z') +
    path(shadow, 'M25 435L196 409H370L317 435ZM735 320L796 294H960L896 320Z') +
    numeral(three, 179, 160, shadow, 'url(#mint)') +
    numeral(four, 815, 43, ink, 'url(#ivory)') +
    // Rise one storey in fifteen treads.
    path(ink, 'M416 435H435L735 320H797V351H742L473 466H416Z') +
    repeat(15, (i) =>
      group(`translate(${435 + i * 20} ${435 - i * 7.67})`, path(paper, 'M0 0v-8h21v9z')),
    ) +
    path(paper, 'M735 312H808V320H735Z') +
    path(ink, 'M574 382l2 -20h9l2 12 5 3 -6 2 -5 -9 -3 12Z') +
    path('#f44a1b', 'M573 364L577 346Q581 341 586 346L589 364Z') +
    disc(ink, 582, 341, 4) +
    path('#f44a1b', 'M583 349L553 342L528 349L551 346L580 354Z') +
    cypress(55, 426, 174, ink) +
    cypress(95, 430, 98, ink) +
    cypress(1093, 311, 117, ink) +
    cypress(1127, 315, 159, ink) +
    path(shadow, 'M0 490L191 572H273V640H0ZM1200 419L995 519H901V640H1200Z') +
    path(ink, 'M0 523L235 631H0ZM1200 460L883 630H1200Z')
  )
}

const drawSky = (x: number, y: number, size: number) =>
  path('url(#sky)', 'M0 0H1200V630H0Z') + disc('url(#ivory)', x, y, size)
const stars = repeat(35, (i) =>
  disc(paper, (i * 377 + 120) % 1200, (i ** 2 * 59 + 54) % 490, 1 + (i % 3) * 0.6),
)
const night = path('url(#night)', 'M0 0H1200V630H0Z') + stars
const ridge = (p: Palette) => drawSky(704, 210, 146) + valley(p) + birds(282, 143, 0.9)
const flag = (x: number, y: number, ink: string) =>
  group(
    `translate(${x} ${y})`,
    path(ink, 'M0 0v-94h4V0Z') + path('#ff4d27', 'M4 -93l86 18 -86 16Z'),
  )

function road(p: Palette) {
  const [ink, shadow, mid, light, sun] = p
  return (
    drawSky(765, 214, 172) +
    birds(362, 120) +
    path(light, 'M0 120L580 305L980 223L1200 142V640H0Z') +
    path(mid, 'M0 221L588 344L1200 215V630H0Z') +
    path(shadow, 'M0 369Q279 265 588 333Q970 415 1200 300V630H0Z') +
    path(ink, 'M0 432Q390 368 710 451Q1007 528 1200 444V630H0Z') +
    path(
      'url(#ivory)',
      'M227 630C300 496 901 526 891 455C881 392 407 416 407 364Q405 331 760 301Q461 337 461 364C461 392 1024 366 1024 459C1024 557 613 548 588 630Z',
    ) +
    flag(744, 306, ink) +
    cypress(184, 390, 194, ink) +
    cypress(126, 405, 132, ink) +
    cypress(1007, 333, 102, shadow) +
    repeat(4, (i) => disc(sun, 1054 + i * 32, 531 - i * 7, 4))
  )
}

function sea([, shadow, mid, light, sun]: Palette) {
  return (
    path('url(#night)', 'M0 396H1200V630H0Z') +
    repeat(48, (i) => {
      const width = 22 + ((i * 71) % 145)
      return path(
        [shadow, light, mid][i % 3],
        `M${(i * 333) % 1200} ${399 + ((i * 37) % 226)}h${width}l-22 2Z`,
      )
    }) +
    repeat(13, (i) =>
      path(
        sun,
        `M${732 + i * 5 + (i % 3) * 12} ${400 + i * 12}h${191 - i * 14}l-29 5H${735 + i * 5}Z`,
      ),
    )
  )
}

function lighthouse(p: Palette) {
  const [ink, shadow, mid, light] = p
  return (
    night +
    disc(paper, 838, 344, 132) +
    path(mid, 'M0 336L357 398H1200L1122 321L1040 365L1002 353L899 397H0Z') +
    sea(p) +
    path(ink, 'M0 351L246 322L317 347L460 347L575 491L744 557H528L691 630H0Z') +
    path(shadow, 'M0 420L244 366L105 484L368 630H0Z') +
    path(light, 'M300 348L327 169H389L417 348Z') +
    path(paper, 'M358 169H389L417 348H358Z') +
    path(p[5], 'M311 276L318 231H398L405 276Z') +
    path(ink, 'M312 173H405V161H393V111H404L360 78L313 111H324V161H312Z') +
    path(paper, 'M334 122H384V152H334Z') +
    '<g opacity=".44">' +
    path('url(#ivory)', 'M359 137L1200 -55V300Z') +
    '</g>' +
    cypress(200, 339, 107, ink) +
    cypress(172, 344, 72, ink) +
    birds(713, 234, 0.57)
  )
}

function fleet(p: Palette) {
  const [ink, shadow, mid] = p
  const boat =
    path(paper, 'M0 0V-290L-197 0ZM15 -234L134 0H15Z') +
    path(ink, 'M-210 15H165L116 55H-152Z') +
    path(p[5], 'M-152 -66L0 -290V-228L-104 -66Z')
  return (
    drawSky(836, 248, 176) +
    birds(948, 104, 0.77) +
    path(mid, 'M0 238L348 402H0ZM1200 257L890 400H1200Z') +
    path(shadow, 'M0 307L221 397H0Z') +
    sea(p) +
    group('translate(422 435) scale(1.19)', boat) +
    group('translate(992 409) scale(.48)', boat)
  )
}

// A wall cut through with arches. Each opening looks out on the same landscape.
function arcade(p: Palette, count: number, top: number) {
  const [ink, shadow, mid, light] = p
  const spacing = 1040 / count
  const width = Math.min(spacing * 0.78, 468)
  const arch = (i: number) =>
    `M${600 + (i - (count - 1) / 2) * spacing - width / 2} 475V${top + width / 2}a${width / 2} ${width / 2} 0 0 1 ${width} 0V475Z`
  return (
    drawSky(600, 288, 110) +
    valley(p) +
    birds(535, 198, 0.52) +
    path(ink, 'M0 0H1200V630H0Z' + repeat(count, arch)) +
    path('url(#night)', 'M0 0H1200V476H0Z' + repeat(count, arch)) +
    path(shadow, 'M0 475H1200V630H0Z') +
    repeat(count, (i) => {
      const x = 600 + (i - (count - 1) / 2) * spacing - width / 2
      return group(
        `translate(${x} 475)`,
        path(
          light,
          `M0 0h${width}l${(x + width - 600) * 0.64 - 232} 156H${(x - 600) * 0.64 - 232}Z`,
        ),
      )
    }) +
    path(mid, 'M1200 475V630H1011Z') +
    cypress(1097, 482, 221, ink) +
    cypress(1133, 489, 137, ink)
  )
}

function peak(p: Palette) {
  const [ink, shadow, mid, light] = p
  return (
    ridge(p) +
    path(shadow, 'M0 496L433 289L689 141L1200 554V630H0Z') +
    path(ink, 'M0 510L421 342L689 141L555 390L626 359L451 630H0Z') +
    path(light, 'M689 141L867 285L756 241L805 346L681 253L617 275Z') +
    path(paper, 'M689 141L755 196L713 185L687 220L608 202Z') +
    path(mid, 'M622 630L1033 385L1200 495V630Z') +
    path(ink, 'M1200 410L763 630H1200Z') +
    flag(689, 142, ink)
  )
}

const cube = (x: number, y: number, w: number, h: number, [top, left, right]: readonly string[]) =>
  group(
    `translate(${x} ${y})`,
    path(left, `M${-w} 0 0 ${w / 2}v${h}l${-w} ${-w / 2}Z`) +
      path(right, `M0 ${w / 2} ${w} 0v${h}l${-w} ${w / 2}Z`) +
      path(top, `M0 ${-w / 2} ${w} 0 0 ${w / 2} ${-w} 0Z`),
  )

function tiles(p: Palette, heights: number[][], lift = 0) {
  const [ink, shadow, mid, light, sun, accent] = p
  const n = heights.length
  const unit = 340 / n
  return (
    night +
    heights
      .map((row, i) =>
        row
          .map((h, j) => {
            const x = 600 + (j - i) * unit
            const y = 226 + (i + j) * unit * 0.5
            const colors =
              h > 2 ? [sun, accent, shadow] : h === 2 ? [paper, light, mid] : [light, mid, shadow]
            return h === 0
              ? cube(x, y + 76, unit - 4, 12, [ink, shadow, ink])
              : cube(x, y + 76 - h * 48 - (h > 2 ? lift : 0), unit - 4, h * 48, colors)
          })
          .join(''),
      )
      .join('')
  )
}

function layers(p: Palette, count: number, offset = 0) {
  const [ink, shadow, mid, light, sun, accent] = p
  return (
    night +
    repeat(count, (i) =>
      cube(
        600 + offset * (i - (count - 1) / 2),
        444 - (i * 285) / (count - 1),
        288,
        31,
        i === count - 1
          ? [paper, light, mid]
          : i === count - 2
            ? [sun, accent, shadow]
            : [mid, shadow, ink],
      ),
    )
  )
}

function book(p: Palette) {
  const [ink, shadow, mid, light, sun] = p
  return (
    night +
    disc('url(#ivory)', 600, 274, 171) +
    path(ink, 'M597 583L165 413V204L597 369L1035 204V413Z') +
    repeat(5, (i) =>
      path(
        [shadow, mid, light, sun, paper][i],
        `M600 556Q370 ${427 - i * 43} ${182 + i * 32} 396V${186 - i * 24}Q501 ${215 - i * 29} 600 364Q699 ${215 - i * 29} ${1018 - i * 32} ${186 - i * 24}V396Q830 ${427 - i * 43} 600 556Z`,
      ),
    ) +
    path('url(#mint)', 'M600 556V364Q698 99 890 90V396Q830 255 600 556Z') +
    path(p[5], 'M724 392L761 367V523L742 514L724 546Z')
  )
}

const orbit = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  color: string,
  stroke = 3,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="none" stroke="${color}" stroke-width="${stroke}"/>`

function lens(p: Palette) {
  const [ink, shadow, mid, light, , accent] = p
  return (
    night +
    repeat(5, (i) => cube(180 + i * 212, 291, 92, 60, [light, mid, shadow])) +
    path(ink, 'M700 376L940 542L901 591L670 418Z') +
    disc(paper, 568, 272, 205) +
    disc(ink, 568, 272, 183) +
    cube(568, 241, 142, 69, [paper, light, mid]) +
    disc(accent, 568, 235, 36)
  )
}

function moire(p: Palette, mode: 'loop' | 'focus' | 'motion' | 'chain') {
  const [ink, shadow, mid, light, sun, accent] = p
  const lines =
    mode === 'focus'
      ? repeat(13, (i) =>
          orbit(600, 315, 418 - i * 27, 267 - i * 16, i * 3, i % 3 === 0 ? sun : light, 6),
        )
      : mode === 'motion'
        ? repeat(19, (i) =>
            orbit(
              210 + 40 * i,
              315 + 102 * Math.cos(i / 4),
              113,
              159,
              18,
              i % 3 === 0 ? sun : light,
              5,
            ),
          )
        : mode === 'loop'
          ? repeat(16, (i) =>
              orbit(
                600,
                315,
                368,
                168,
                Math.sin((i / 15) * Math.PI * 2) * 31,
                i % 2 === 0 ? sun : light,
                4,
              ),
            )
          : repeat(4, (i) =>
              orbit(
                310 + i * 192,
                315,
                192,
                94,
                i % 2 === 0 ? -40 : 40,
                [mid, light, sun, accent][i],
                43,
              ),
            )
  return (
    path('url(#night)', 'M0 0H1200V630H0Z') +
    lines +
    (mode === 'chain'
      ? ''
      : disc(ink, 600, 315, 75) +
        disc(accent, 600, 309, 65) +
        disc(sun, 579, 286, 20) +
        disc(shadow, 599, 403, 6))
  )
}

function orbitals(p: Palette) {
  const [, shadow, mid, light, sun, accent] = p
  return (
    night +
    repeat(3, (i) => orbit(600, 315, 394, 88, i * 55 - 55, light, 4)) +
    disc('url(#ivory)', 600, 315, 116) +
    disc(accent, 209, 315, 42) +
    disc(mid, 991, 315, 33) +
    disc(sun, 782, 69, 21) +
    disc(shadow, 399, 561, 21)
  )
}

function prism(p: Palette) {
  const [ink, shadow, mid, light, sun, accent] = p
  return (
    night +
    path(paper, 'M0 210L524 306V316L0 235Z') +
    repeat(5, (i) =>
      path([accent, sun, paper, light, mid][i], `M625 313L1200 ${38 + i * 108}v80Z`),
    ) +
    path(ink, 'M600 54L905 538H293Z') +
    path('url(#mint)', 'M600 54L623 412L293 538Z') +
    path(shadow, 'M600 54L905 538L623 412Z') +
    path(paper, 'M436 279L623 310L758 306L623 320Z')
  )
}

function shutters(p: Palette, mode: 'fold' | 'steps' | 'split' | 'fan') {
  const [ink, shadow, mid, , sun, accent] = p
  const panel =
    path(paper, 'M-68 -163L68 -212V165L-68 212Z') +
    path(mid, 'M-68 -163V212L-85 200V-173L50 -222L68 -212Z') +
    path('url(#haze)', 'M-48 -137L48 -172V143L-48 178Z')
  return (
    night +
    repeat(5, (i) => {
      const turn = mode === 'fan' ? (i - 2) * 25 : mode === 'fold' ? (i % 2 === 0 ? -10 : 10) : 0
      const y = mode === 'steps' ? 436 - i * 61 : mode === 'split' && i === 2 ? 225 : 320
      const distance = mode === 'fan' ? 100 : 179
      return group(
        `translate(${600 + (i - 2) * distance} ${y}) rotate(${turn}) scale(.84)`,
        panel + disc([sun, shadow, accent, ink, sun][i], 0, 80 - i * 40, 36),
      )
    })
  )
}

function horizon(p: Palette) {
  const [ink, shadow, mid, light] = p
  return (
    drawSky(600, 284, 191) +
    birds(849, 138) +
    repeat(7, (i) =>
      path(
        [light, mid, shadow, ink][i % 4],
        `M0 ${300 + i * 50}Q280 ${222 + i * 28} 609 ${359 + i * 42}T1200 ${263 + i * 50}V640H0Z`,
      ),
    ) +
    path(ink, 'M0 478L355 510L619 630H0Z') +
    cypress(256, 521, 185, ink) +
    cypress(200, 513, 143, ink)
  )
}

const motifs = {
  crossing,
  road,
  lighthouse,
  fleet,
  peak,
  book,
  lens,
  prism,
  orbitals,
  horizon,
  windows: (p: Palette) => arcade(p, 3, 64),
  gateway: (p: Palette) => arcade(p, 1, 38),
  twins: (p: Palette) => arcade(p, 2, 84),
  stages: (p: Palette) => layers(p, 5),
  copies: (p: Palette) => layers(p, 2, 177),
  bundle: (p: Palette) => layers(p, 4, -90),
  loop: (p: Palette) => moire(p, 'loop'),
  motion: (p: Palette) => moire(p, 'motion'),
  focus: (p: Palette) => moire(p, 'focus'),
  chain: (p: Palette) => moire(p, 'chain'),
  fold: (p: Palette) => shutters(p, 'fold'),
  steps: (p: Palette) => shutters(p, 'steps'),
  split: (p: Palette) => shutters(p, 'split'),
  fan: (p: Palette) => shutters(p, 'fan'),
  block: (p: Palette) => night + cube(600, 205, 272, 234, [paper, p[3], p[2]]),
  gap: (p: Palette) =>
    tiles(p, [
      [2, 1, 2],
      [1, 0, 1],
      [2, 1, 2],
    ]),
  section: (p: Palette) =>
    tiles(
      p,
      [
        [1, 1, 1],
        [1, 3, 1],
        [1, 1, 1],
      ],
      125,
    ),
  terraces: (p: Palette) =>
    tiles(p, [
      [4, 3, 2, 1],
      [4, 3, 2, 1],
      [4, 3, 2, 1],
      [4, 3, 2, 1],
    ]),
  pairs: (p: Palette) =>
    tiles(
      p,
      [
        [3, 1],
        [1, 3],
      ],
      28,
    ),
  grid: (p: Palette) =>
    tiles(p, [
      [2, 2, 3, 1],
      [2, 2, 1, 1],
      [1, 3, 2, 2],
      [1, 1, 2, 2],
    ]),
  strata: (p: Palette) =>
    tiles(p, [
      [1, 2, 3],
      [1, 2, 3],
      [1, 2, 3],
    ]),
  patch: (p: Palette) =>
    tiles(
      p,
      [
        [1, 1, 1, 1],
        [1, 3, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ],
      80,
    ),
  campus: (p: Palette) =>
    tiles(
      p,
      [
        [2, 1, 4],
        [1, 3, 2],
        [3, 1, 1],
      ],
      14,
    ),
  kit: (p: Palette) =>
    tiles(
      p,
      [
        [2, 3],
        [1, 2],
      ],
      75,
    ),
}

export type CoverArt = { palette: keyof typeof palettes; motif: keyof typeof motifs }

export function renderCoverSvg({ palette, motif }: CoverArt) {
  const p = palettes[palette]
  const [ink, shadow, mid, light, sun] = p
  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    ${gradient('sky', shadow, light, sun)}${gradient('haze', mid, light, sun)}
    ${gradient('ivory', paper, sun)}${gradient('mint', paper, light)}
    ${gradient('night', ink, shadow, mid)}
  </defs>
  ${motifs[motif](p)}
  </svg>`
}
