import { useId } from 'react'

export const dials = {
  Petrol: ['#103535', '#397679', '#14484f', '#061f25', '#dceddf'],
  Silver: ['#aba9a0', '#fffef8', '#dedcd2', '#9e9f9c', '#172a30'],
  Claret: ['#531724', '#ac5261', '#622234', '#2e0818', '#ffe8d1'],
}
export const straps = {
  Cognac: ['#34170e', '#9c532c', '#bd7744', '#754125', '#ecc18b'],
  Onyx: ['#100f10', '#292829', '#525256', '#222125', '#b1a9a0'],
  Moss: ['#172018', '#434c33', '#7f8661', '#37402f', '#e0d7ad'],
}

const mirror = [
  '#171a1c',
  '#bababa',
  '#f7faf7',
  '#757977',
  '#e8e7de',
  '#545859',
  '#ffffff',
  '#1f2527',
  '#8b8b85',
  '#fcf8f1',
  '#717574',
]
const angles = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count)
const minutes = angles(60)
const hours = angles(12)

/** A fixed 10:08:36 display. Each finish replaces the material of the part
 * it belongs to, leaving the case, applied markers and hands in place. */
export function Watch({ dial, strap }: { dial: keyof typeof dials; strap: keyof typeof straps }) {
  const prefix = useId()
  const url = (id: string) => 'url(#' + prefix + id + ')'
  const [body, bright, mid, edge, ink] = dials[dial]
  const [dark, hide, light, fold, thread] = straps[strap]
  const blade = dial === 'Silver' ? '#13313b' : '#fffff3'
  const accent = dial === 'Silver' ? '#8a3918' : '#efb97d'
  const gradient = (name: string, colours: string[], angle: number = 0) => (
    <linearGradient id={prefix + name} gradientTransform={'rotate(' + angle + ' .5 .5)'}>
      {colours.map((color, i) => (
        <stop key={i} offset={i / (colours.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  )
  return (
    <svg
      viewBox="-256 -530 512 1060"
      className="verrin-watch"
      data-dial={dial}
      data-strap={strap}
      role="img"
      aria-label={'Courbe 38 with ' + dial + ' dial and ' + strap + ' strap'}
    >
      <defs>
        {gradient('steel', mirror, 34)}
        {gradient('rim', [...mirror].reverse(), -60)}
        {gradient(
          'flank',
          [
            '#181a1a',
            '#515a5c',
            '#babdb9',
            '#fefefd',
            '#929797',
            '#474747',
            '#cecfcd',
            '#fbfcfb',
            '#585957',
          ],
          52,
        )}
        {gradient('lug', ['#1a1e20', '#818585', '#e9eae6', '#a5a8a6', '#505658', '#171e20'])}
        {gradient('hide', [dark, fold, hide, light, hide, hide, fold, fold, dark])}
        {gradient('sun', [edge, body, bright, mid, body, edge], 55)}
        {gradient('shade', [edge, mid, bright, body, edge], -28)}
        {gradient('hand', ['#586165', '#fff', '#c1c5c1', '#e9eddf', '#5b605f'], 35)}
        <radialGradient id={prefix + 'vignette'}>
          <stop offset="0.55" stopColor={edge} stopOpacity="0" />
          <stop offset=".9" stopColor={edge} stopOpacity=".47" />
          <stop offset="1" stopColor="#030909" stopOpacity=".91" />
        </radialGradient>
        <linearGradient id={prefix + 'glass'} x2=".65" y2="1">
          <stop stopColor="#fff" stopOpacity=".21" />
          <stop offset=".32" stopColor="#c8e3f7" stopOpacity=".035" />
          <stop offset=".34" stopColor="#fff" stopOpacity=".09" />
          <stop offset=".65" stopColor="#ccc" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".06" />
        </linearGradient>
        <filter id={prefix + 'grain'} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".32 .46" numOctaves="3" seed="17" />
          <feColorMatrix type="saturate" values="0" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
        <pattern id={prefix + 'knurl'} width="4" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 .75H4" stroke="#fff" strokeOpacity=".6" strokeWidth="1.1" />
          <path d="M0 3.3H4" stroke="#141919" strokeOpacity=".73" strokeWidth="2" />
        </pattern>
        <g id={prefix + 'leather'}>
          <path d="M-98 153H98L83 534H-83Z" fill={url('hide')} stroke={dark} strokeWidth="2" />
          <path
            d="M-96 160H96L81 535H-81Z"
            filter={url('grain')}
            opacity=".34"
            style={{ mixBlendMode: 'overlay' }}
          />
          {[-1, 1].map((side) => (
            <g key={side} transform={'scale(' + side + ' 1)'}>
              <path
                d="M92 187L78 534"
                stroke={light}
                strokeOpacity=".45"
                fill="none"
                strokeWidth="1.3"
              />
              <path d="M78 198L65 534" stroke={dark} strokeOpacity=".54" strokeWidth="3.6" />
              <path
                d="M78 198L65 534"
                stroke={thread}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeDasharray="8 5"
              />
              <path
                d="M95 130L96 229Q98 237 107 235L127 229Q134 183 164 130L155 93Z"
                fill={url('lug')}
                stroke="#474b4c"
              />
              <path d="M98 154L100 230L120 225Q128 167 155 123Z" fill={url('flank')} />
              <path
                d="M101 226L119 221Q124 172 149 119"
                stroke="#f9f7f0"
                fill="none"
                strokeWidth="1.7"
              />
            </g>
          ))}
        </g>
        <g id={prefix + 'index'}>
          <path
            d="M-4.7-154H4.7L3.4-128H-3.4Z"
            fill="#050a0a"
            opacity=".55"
            transform="translate(1.5 2)"
          />
          <path d="M-4-154H4L3-128H-3Z" fill={url('hand')} stroke={blade} strokeWidth=".6" />
          <path d="M0-154H4L3-128H0Z" fill={dial === 'Silver' ? '#384549' : '#909595'} />
        </g>
      </defs>
      <use href={'#' + prefix + 'leather'} />
      <use href={'#' + prefix + 'leather'} transform="rotate(180)" />
      <rect x="190" y="-15" width="21" height="30" fill={url('flank')} />
      <rect x="203" y="-22" width="21" height="44" rx="5" fill={url('rim')} stroke="#3f4042" />
      <rect x="204" y="-21" width="19" height="42" rx="4" fill={url('knurl')} />
      <circle cy="4" r="202" fill={url('flank')} stroke="#585854" strokeWidth="2" />
      <circle r="201" fill={url('steel')} stroke={url('rim')} strokeWidth="3" />
      <circle r="196" fill={url('rim')} stroke="#2c3232" strokeWidth="1.2" />
      <circle r="190" fill={url('flank')} stroke={url('steel')} strokeWidth="4" />
      <circle r="181" fill={url('steel')} stroke="#f5f4ed" strokeWidth="1.5" />
      <circle r="176" fill={url('sun')} stroke="#212527" strokeWidth="4" />
      <circle r="175" fill={url('vignette')} />
      {[170, 162, 156].map((r, i) => (
        <circle
          key={r}
          r={r}
          fill="none"
          stroke={ink}
          strokeWidth={i === 1 ? '.35' : '.8'}
          opacity=".63"
        />
      ))}
      {minutes.map((angle, i) => (
        <path
          key={i}
          d="M0 -156V-170"
          transform={'rotate(' + angle + ')'}
          stroke={ink}
          strokeWidth={i % 5 === 0 ? 2.5 : 1}
        />
      ))}
      {hours.map((angle) =>
        angle === 0 ? (
          <g key="12">
            <use href={'#' + prefix + 'index'} x="-6" />
            <use href={'#' + prefix + 'index'} x="6" />
          </g>
        ) : angle !== 180 ? (
          <use key={angle} href={'#' + prefix + 'index'} transform={'rotate(' + angle + ')'} />
        ) : null,
      )}
      <g fill={ink} textAnchor="middle" fontFamily="Georgia,serif">
        <path d="M-13-106H-6L0-92L6-106H13L0-86ZM-3-106H3L0-98Z" />
        <text fontSize="17" letterSpacing="3" y="-64" x="1.5">
          VERRIN
        </text>
        <text fontSize="6.8" y="-52" letterSpacing="2.5" x="1">
          JURA
        </text>
        <text fontStyle="italic" fontSize="12" y="34">
          Courbe
        </text>
      </g>
      <g transform="translate(0 92)">
        <circle r="46" fill={url('shade')} stroke={url('rim')} strokeWidth="1.6" />
        {Array.from({ length: 13 }, (_, i) => (
          <circle
            key={i}
            r={i * 2.7 + 2}
            fill="none"
            stroke={edge}
            strokeWidth=".65"
            opacity=".39"
          />
        ))}
        {minutes.map((angle, i) => (
          <path
            key={i}
            d={i % 5 ? 'M0-41V-43' : 'M0-37V-43'}
            transform={'rotate(' + angle + ')'}
            stroke={ink}
            strokeWidth={i % 5 ? '.65' : '1.4'}
          />
        ))}
        <g fill={ink} textAnchor="middle" fontFamily="Georgia,serif" fontSize="8">
          <text y="-25">60</text>
          <text y="31">30</text>
          <text x="-28" y="3">
            45
          </text>
          <text x="28" y="3">
            15
          </text>
        </g>
        <path d="M-1 12V0L0-41L1 0V12Z" transform="rotate(216)" fill={accent} />
        <circle r="3.5" fill={url('steel')} />
        <circle r="1.5" fill="#071314" />
      </g>
      {[
        { angle: -56, length: 105, width: 9 },
        { angle: 48, length: 148, width: 6 },
      ].map(({ angle, length, width }) => (
        <g key={angle} transform={'rotate(' + angle + ')'}>
          <path
            d={'M0 10L-' + width + ' -22L0 -' + length + 'L' + width + ' -22Z'}
            fill="#050908"
            opacity=".46"
            transform="translate(2 4)"
          />
          <path
            d={'M0 10L-' + width + ' -22L0 -' + length + 'L' + width + ' -22Z'}
            fill={blade}
            stroke={url('hand')}
            strokeWidth="1"
          />
          <path
            d={'M0 9V-' + length + 'L' + width + ' -22Z'}
            fill={dial === 'Silver' ? '#527483' : '#a6aaa7'}
          />
        </g>
      ))}
      <circle r="8" fill={url('steel')} stroke="#272e31" />
      <circle r="4" fill={accent} />
      <circle r="2" fill={edge} />
      <circle r="175" fill={url('glass')} />
    </svg>
  )
}
