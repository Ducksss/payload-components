// @vitest-environment jsdom
import { act, type ComponentType, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Load the consumer modules without pulling the starter's generated Payload types into site tsc.
type Block = ComponentType<Record<string, unknown>>
const { CodeTabsBlock } = await vi.importActual<{ CodeTabsBlock: Block }>(
  '../../payload-components/source/blocks/CodeTabs/Component',
)
const { DataTableBlock } = await vi.importActual<{ DataTableBlock: Block }>(
  '../../payload-components/source/blocks/DataTable/Component',
)
const { ChartsBlock } = await vi.importActual<{ ChartsBlock: Block }>(
  '../../payload-components/source/blocks/Charts/Component',
)
const { MathBlock } = await vi.importActual<{ MathBlock: Block }>(
  '../../payload-components/source/blocks/Math/Component',
)

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

const render = (element: ReactElement) => act(() => root.render(element))
const click = async (element: HTMLElement) => {
  await act(async () => element.click())
}

describe('Code Tabs', () => {
  const tabs = [
    { language: 'HTML', code: '<strong>Example</strong>' },
    { language: 'Python', code: 'if ready:\n    print(42)\n' },
    { language: 'Shell', code: 'echo 42' },
  ]

  it('links unique tabs to escaped panels across repeated server-rendered examples', () => {
    host.innerHTML = renderToStaticMarkup(
      <>
        <CodeTabsBlock title="First" tabs={tabs} id={0} className="example" disableInnerContainer />
        <CodeTabsBlock title="Second" tabs={tabs} />
      </>,
    )
    expect(host.querySelector('#block-0.example')?.classList.contains('max-w-3xl')).toBe(false)
    expect(host.querySelector('strong')).toBeNull()
    const all = host.querySelectorAll('[role=tab]')
    expect(new Set(Array.from(all, (tab) => tab.id)).size).toBe(6)
    for (const tab of all) {
      const panel = document.getElementById(tab.getAttribute('aria-controls')!)!
      expect(panel.getAttribute('aria-labelledby')).toBe(tab.id)
      expect(panel.hidden).toBe(tab.getAttribute('aria-selected') === 'false')
    }
  })

  it('keeps copy focus, ignores repeat clicks and isolates pending writes across tabs', async () => {
    let finish!: () => void
    const pending = new Promise<void>((resolve) => {
      finish = resolve
    })
    const writeText = vi.fn(() => pending)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<CodeTabsBlock title="Example" tabs={tabs} />)

    const copy = host.querySelector<HTMLButtonElement>('[aria-label="Copy HTML code"]')!
    copy.focus()
    await click(copy)
    await click(copy)
    expect(copy.disabled).toBe(false)
    expect(copy.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(copy)
    expect(writeText).toHaveBeenCalledTimes(1)

    await click(host.querySelectorAll<HTMLButtonElement>('[role=tab]')[1])
    await act(async () => finish())
    expect(host.querySelector('[role=status]')?.textContent).toBe('')
  })

  it('moves focus and selection together, wraps and copies the active code verbatim', async () => {
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('denied'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<CodeTabsBlock title="Example" tabs={tabs} />)
    const buttons = host.querySelectorAll<HTMLButtonElement>('[role=tab]')
    buttons[0].focus()
    for (const [key, index] of [
      ['ArrowLeft', 2],
      ['ArrowRight', 0],
      ['End', 2],
      ['Home', 0],
      ['ArrowRight', 1],
    ] as const) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      act(() => {
        document.activeElement?.dispatchEvent(event)
      })
      expect(event.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(buttons[index])
      expect(host.querySelector('[role=tab][tabindex="0"]')).toBe(buttons[index])
      expect(host.querySelector('[role=tabpanel]:not([hidden]) code')?.textContent).toBe(
        tabs[index].code,
      )
    }
    await click(host.querySelector('[aria-label="Copy Python code"]')!)
    expect(writeText).toHaveBeenCalledWith(tabs[1].code)
    expect(host.querySelector('[role=status]')?.textContent).toBe('Copied')
    await click(buttons[0])
    expect(host.querySelector('[role=status]')?.textContent).toBe('')
    await click(host.querySelector('[aria-label="Copy HTML code"]')!)
    expect(host.querySelector('[role=status]')?.textContent).toBe('Copy unavailable')
    expect(host.querySelector('[role=tabpanel]:not([hidden]) code')?.textContent).toBe(tabs[0].code)
  })
})

describe('Data Table', () => {
  const columns = [
    { label: 'Version', format: 'text' },
    { label: 'Change', format: 'number' },
  ]
  const row = (...values: string[]) => ({ cells: values.map((value) => ({ value })) })

  it('cycles stable numeric and natural text sorts without changing the authored rows', async () => {
    const rows = Object.freeze([
      row('v10', '10'),
      row('v2', '-1.2'),
      row('v3', '2'),
      row('v1', '2'),
      row('v4'),
    ])
    render(<DataTableBlock caption="Results" columns={columns} rows={rows} />)
    const names = () =>
      Array.from(host.querySelectorAll('tbody td:first-child'), (cell) => cell.textContent)
    const buttons = host.querySelectorAll<HTMLButtonElement>('thead button')
    expect(host.querySelector('caption')?.textContent).toBe('Results')
    expect(host.querySelector('[aria-sort]')).toBeNull()
    await click(buttons[1])
    expect(names()).toEqual(['v2', 'v3', 'v1', 'v10', 'v4'])
    expect(host.querySelector('th[aria-sort=ascending]')?.textContent).toBe('Change')
    await click(buttons[1])
    expect(names()).toEqual(['v10', 'v3', 'v1', 'v2', 'v4'])
    expect(host.querySelector('th[aria-sort=descending]')?.textContent).toBe('Change')
    await click(buttons[1])
    expect(names()).toEqual(['v10', 'v2', 'v3', 'v1', 'v4'])
    expect(host.querySelector('[aria-sort]')).toBeNull()
    await click(buttons[0])
    expect(names()).toEqual(['v1', 'v2', 'v3', 'v4', 'v10'])
  })

  it('validates rectangular data and signed decimal columns in the Payload config', async () => {
    type Field = {
      name: string
      validate: (
        value: unknown,
        context: { siblingData: { columns: typeof columns } },
      ) => string | true
    }
    const { DataTable } = await vi.importActual<{ DataTable: { fields: Field[] } }>(
      '../../payload-components/source/blocks/DataTable/config',
    )
    const field = DataTable.fields.find(({ name }) => name === 'rows')!
    const validate = (value: unknown) => field.validate(value, { siblingData: { columns } })
    expect(validate([row('v1', '-1.25')])).toBe(true)
    expect(validate([row('v1')])).toMatch(/Row 1/)
    expect(validate([row('v1', '2 KB')])).toMatch(/column 2/)
    expect(validate([])).not.toBe(true)
  })
})

describe('Charts', () => {
  const points = [
    { label: 'Mon', value: -4 },
    { label: 'Tue', value: 0 },
    { label: 'Wed', value: 4 },
  ]

  it('draws signed bars about zero and exposes the same values in a captioned table', () => {
    host.innerHTML = renderToStaticMarkup(
      <ChartsBlock chartType="bar" title="Daily change" unit="ms" points={points} />,
    )
    expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(
      Array.from(host.querySelectorAll('rect'), (bar) => [
        bar.getAttribute('y'),
        bar.getAttribute('height'),
      ]),
    ).toEqual([
      ['50%', '50%'],
      ['50%', '0%'],
      ['0%', '50%'],
    ])
    expect(host.querySelector('caption')?.textContent).toBe('Daily change (ms)')
    expect(Array.from(host.querySelectorAll('th[scope=col]'), (cell) => cell.textContent)).toEqual([
      'Mon',
      'Tue',
      'Wed',
    ])
    expect(Array.from(host.querySelectorAll('td'), (cell) => cell.textContent)).toEqual([
      '-4',
      '0',
      '4',
    ])
  })

  it('plots a line even for zero ranges, rejects unpopulated points and keeps finite coordinates', () => {
    for (const value of [0, Number.MAX_VALUE]) {
      const samples = [
        null,
        { label: 'Missing', value: NaN },
        { label: 'A', value: -value },
        { label: 'B', value },
      ]
      const html = renderToStaticMarkup(<ChartsBlock chartType="line" points={samples} />)
      expect(html).not.toMatch(/NaN|Infinity|Missing|<rect/)
      host.innerHTML = html
      expect(host.querySelectorAll('g line')).toHaveLength(1)
      expect(host.querySelectorAll('circle')).toHaveLength(2)
    }
  })
})

describe('Math', () => {
  it('typesets accessible display math and escapes text captions', () => {
    host.innerHTML = renderToStaticMarkup(
      <MathBlock latex={String.raw`\frac{a}{b}`} caption="<b>Ratio</b>" />,
    )
    expect(host.querySelector('.katex-display .katex-html')).not.toBeNull()
    expect(host.querySelector('math mfrac')).not.toBeNull()
    expect(host.querySelector('figcaption')?.textContent).toBe('<b>Ratio</b>')
    expect(host.querySelector('b')).toBeNull()
  })

  it('does not create links or fetch images, and escapes invalid input instead of emitting parser errors', () => {
    for (const latex of [
      String.raw`\href{https://example.com}{link}`,
      String.raw`\includegraphics{https://example.com/image.png}`,
      String.raw`\htmlClass{custom}{x}`,
    ]) {
      host.innerHTML = renderToStaticMarkup(<MathBlock latex={latex} />)
      expect(host.querySelector('a, img, .custom')).toBeNull()
    }
    for (const latex of [String.raw`\frac{<img src=x>`, String.raw`\def\loop{\loop}\loop`]) {
      host.innerHTML = renderToStaticMarkup(<MathBlock latex={latex} />)
      expect(host.querySelector('img')).toBeNull()
      expect(host.querySelector('code')?.textContent).toBe(latex)
    }
    expect(renderToStaticMarkup(<MathBlock latex={'x'.repeat(4097)} />)).toContain('4096')
  })
})

it('omits incomplete draft blocks', () => {
  expect(
    renderToStaticMarkup(
      <>
        <CodeTabsBlock tabs={[null, { language: 'HTML' }]} />
        <DataTableBlock columns={[]} rows={null} />
        <ChartsBlock points={[null]} />
        <MathBlock latex="  " />
      </>,
    ),
  ).toBe('')
})
