import { Aperture, Globe, Layers, Radio, Waves, Waypoints } from 'lucide-react'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// Source-controlled artwork only. Editable fields never enter an SVG.
type Asset = { filename: string; alt: string; width: number; height: number; svg: string }
export const artwork: Asset[] = []
function asset(key: string, alt: string, width: number, height: number, children: React.ReactNode) {
  const filename = `${key}.svg`
  const svg = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fontFamily="Arial, sans-serif"
      fill="#141414"
    >
      {children}
    </svg>,
  )
  artwork.push({ filename, alt, width, height, svg })
  return { file: filename }
}

export const partners = [
  {
    name: 'Northwind',
    Icon: Waves,
    description: 'Sync cohort definitions with your cloud data warehouse.',
  },
  {
    name: 'Tidepool',
    Icon: Radio,
    description: 'Stream customer events from mobile and web clients.',
  },
  {
    name: 'Ferrowatt',
    Icon: Aperture,
    description: 'Connect daily billing events to revenue dashboards.',
  },
  { name: 'Windrose', Icon: Globe, description: 'Turn geographic segments into regional reports.' },
  { name: 'Cartveil', Icon: Layers, description: 'Send funnel changes to your commerce team.' },
  {
    name: 'Loamworks',
    Icon: Waypoints,
    description: 'Route alerts to the people who own each metric.',
  },
].map(({ name, Icon, description }) => ({
  name,
  description,
  icon: asset(`mark-${name.toLowerCase()}`, name, 40, 40, <Icon size={40} color="#111111" />),
  wordmark: asset(
    `logo-${name.toLowerCase()}`,
    name,
    205,
    40,
    <>
      <Icon size={40} color="#151515" />
      <text x={50} y={31} fontSize={30} fontWeight={600} letterSpacing={-1}>
        {name}
      </text>
    </>,
  ),
}))

const colors = ['#111111', '#4a4a4a', '#242424', '#555555', '#333333', '#444444']
export function avatar(name: string, index: number) {
  return asset(
    `avatar-${index}`,
    name,
    400,
    400,
    <>
      <rect width={400} height={400} fill={colors[index % colors.length]} />
      <g transform={`rotate(${index * 23} 200 200)`} opacity=".25">
        {Array.from({ length: 16 }, (_, i) => (
          <circle
            key={i}
            cx={0}
            cy={100}
            r={16 + 30 * i}
            stroke="white"
            strokeWidth={12}
            fill="none"
          />
        ))}
      </g>
      <text x="50%" y={241} textAnchor="middle" fill="white" fontSize={115} fontWeight={600}>
        {name
          .split(' ')
          .map((part) => part[0])
          .join('')}
      </text>
    </>,
  )
}

const charts = {
  overview: ['Active workspaces', '12,840', '#171717'],
  retention: ['90-day retention', '86.2%', '#383838'],
  alerts: ['Requests per minute', '8,432', '#141414'],
}
export function chart(key: keyof typeof charts) {
  const [title, value, color] = charts[key]
  return asset(
    `relay-${key}`,
    `Relay dashboard showing ${title.toLowerCase()} at ${value}`,
    960,
    540,
    <>
      <rect width={960} height={540} fill="#f7f7f7" />
      <rect x={30} y={30} width={900} height={480} rx={16} fill="white" stroke="#dedede" />
      <g transform="translate(60 54)">
        <Layers color={color} size={30} />
        <text x={42} y={24} fontSize={25} fontWeight={700}>
          Relay
        </text>
        <text x={150} y={23} fontSize={18} fill="#595959">
          Product analytics / {title}
        </text>
        <text x={840} y={23} textAnchor="end" fontSize={17} fill="#595959">
          Last 30 days
        </text>
      </g>
      <path d="M30 108H930" stroke="#dedede" />
      <text x={60} y={164} fontSize={23} fill="#595959">
        {title}
      </text>
      <text x={60} y={228} fontSize={52} fontWeight={600}>
        {value}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M60 ${264 + i * 58}h840`} stroke="#d9d9d9" strokeDasharray="6 4" />
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const height = 44 + i * 3.8 + Math.sin(i * 1.5 + key.length) * 18 + Math.cos(i * 0.4) * 19
        return (
          <rect
            key={i}
            x={60 + 28 * i}
            y={438 - height}
            width={20}
            height={height}
            rx={4}
            fill={color}
            opacity={i === 29 ? 1 : 0.58}
          />
        )
      })}
      <text x={60} y={476} fontSize={17} fill="#595959">
        30 days ago
      </text>
      <text x={892} y={476} fontSize={17} fill="#595959" textAnchor="end">
        Today
      </text>
    </>,
  )
}

// The guide covers share the same grid and ink as the demo. Each illustration
// represents the editorial gesture described in its post.
function guide(key: string, alt: string, children: React.ReactNode) {
  asset(
    'guide-' + key,
    alt,
    960,
    600,
    <>
      <defs>
        <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="15" cy="15" r="2" fill="#d4d4d4" />
        </pattern>
      </defs>
      <rect width="960" height="600" fill="#f5f5f5" />
      <rect width="960" height="600" fill="url(#dots)" />
      {children}
    </>,
  )
}

guide(
  'hero',
  'A headline selected for editing',
  <>
    <path
      d="M0 148H960M0 452H960M150 0V600M810 0V600"
      stroke="#c7c7c7"
      strokeWidth="2"
      strokeDasharray="9 9"
    />
    <rect x="150" y="148" width="660" height="304" fill="white" stroke="#141414" strokeWidth="4" />
    <text x="469" y="375" textAnchor="middle" fontSize="216" fontWeight="bold" letterSpacing="-14">
      Hero
    </text>
    <path d="M701 202V400M688 202H714M688 400H714" stroke="currentColor" strokeWidth="6" />
    {[150, 810].flatMap((x) =>
      [148, 452].map((y) => (
        <rect
          key={x + '-' + y}
          x={x - 12}
          y={y - 12}
          width="24"
          height="24"
          fill="white"
          stroke="#141414"
          strokeWidth="4"
        />
      )),
    )}
    <path d="M625 340l137 105-70 7-42 57Z" stroke="white" strokeWidth="12" strokeLinejoin="round" />
  </>,
)

guide(
  'pricing',
  'Three pricing plans with the middle plan highlighted',
  <>
    {['$0', '$49', 'Custom'].map((label, i) => {
      const featured = i === 1
      const ink = featured ? '#fff' : '#141414'
      return (
        <g key={label} transform={`translate(${80 + i * 274} ${featured ? 90 : 130})`} fill={ink}>
          <rect
            width="252"
            height={featured ? 420 : 340}
            rx="24"
            fill={featured ? '#141414' : '#fff'}
            stroke="#141414"
            strokeWidth="4"
          />
          <g transform={featured ? 'translate(0 40)' : undefined}>
            <text x="30" y="94" fontSize={i === 2 ? 48 : 74} fontWeight="bold" letterSpacing="-3">
              {label}
            </text>
            {[0, 1, 2].map((row) => (
              <g
                key={row}
                transform={`translate(34 ${147 + row * 34})`}
                stroke={ink}
                strokeLinecap="round"
              >
                <path d="M0 0l7 7 12-15" fill="none" strokeWidth="5" />
                <path d={`M40 0h${row === 1 ? 95 : 137}`} strokeWidth="10" opacity=".35" />
              </g>
            ))}
            <rect
              x="30"
              y="260"
              width="192"
              height="46"
              rx="10"
              fill={featured ? 'white' : '#ededed'}
            />
          </g>
        </g>
      )
    })}
  </>,
)

guide(
  'posts',
  'A stack of stories with editorial artwork and text',
  <>
    {[2, 1, 0].map((i) => (
      <g key={i} transform={`translate(${180 + 56 * i} ${147 - 34 * i})`}>
        <rect width="488" height="372" rx="20" fill="#fff" stroke="#141414" strokeWidth="4" />
        <rect x="28" y="26" width="432" height="183" rx="8" />
        <clipPath id={'cover' + i}>
          <rect x="28" y="26" width="432" height="183" rx="8" />
        </clipPath>
        <g clipPath={`url(#cover${i})`} fill="none" stroke="white" strokeWidth="6">
          {Array.from({ length: 18 }, (_, j) => (
            <ellipse
              key={j}
              cx={112 + j * 16}
              cy="150"
              rx="96"
              ry="168"
              transform={`rotate(${j * 4} ${112 + j * 16} 150)`}
            />
          ))}
        </g>
        <rect x="28" y="241" width="340" height="25" rx="5" />
        <path d="M36 301h416M36 330h266" stroke="#cacaca" strokeWidth="14" strokeLinecap="round" />
      </g>
    ))}
  </>,
)
