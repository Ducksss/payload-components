/** A pair of quick brush drawings for the shelf heading. */
export function Breakfast() {
  return (
    <div className="pipkin-drawings" aria-hidden="true">
      <svg
        viewBox="0 0 190 150"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.7"
        stroke="currentColor"
        fill="none"
      >
        {/* A striped jug, a clementine and two stalks. */}
        <g transform="rotate(-10 82 86)">
          <path d="M53 53C14 26 6 98 51 98l2-10C25 90 26 53 50 63" fill="var(--pip-paper)" />
          <path
            d="M43 37c18 4 41 2 67-5l-11 24c-3 12 15 28 12 53-3 26-68 31-73 4-7-29 23-40 11-61Z"
            fill="var(--pip-paper)"
          />
          <path d="M49 47q23 5 51-7M56 61q20 2 36-4M45 113q22 12 60-4" />
          <path
            d="M62 70c-3 10-18 22-14 34m22-34c-1 9-11 24-9 39m17-39-3 41m11-42c-1 14 7 23 3 40m4-39q11 20 9 32"
            strokeWidth="5"
          />
          <path
            d="M69 38Q59 6 41 5m39 31q2-22 22-24M55 16Q28 28 28 5q22-4 27 11M90 21Q91 0 115 8q-7 15-25 13"
            fill="currentColor"
          />
        </g>
        <path d="M38 137q44 5 99-2" />
        <path d="M139 88c32-8 39 38 7 44-33 6-37-43-7-44Z" fill="var(--pip-apricot)" />
        <path
          d="M132 95q5-3 14-1m-6-1q-3-17-13-22m12 13q11-22 31-10-12 17-31 10"
          fill="currentColor"
        />
        <path d="M128 106v.5m-3 6v.5m8-3v.5m10-78-1 18m-8-10 17 2" />
      </svg>
      <svg
        viewBox="0 0 190 150"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.7"
        stroke="currentColor"
        fill="none"
      >
        {/* The first coffee and a teaspoon. */}
        <g transform="rotate(8 90 80)">
          <path d="M30 103c1-15 120-22 123-3 4 30-123 36-123 3Z" fill="var(--pip-paper)" />
          <path d="M31 103q53 21 121-2" />
          <path d="M117 60c38-21 37 26 0 25v-8c23 0 21-24 2-8" fill="var(--pip-apricot)" />
          <path
            d="M46 49q38-10 77 1c-3 45-6 55-38 56-28 1-39-15-39-57Z"
            fill="var(--pip-apricot)"
          />
          <path d="M46 51q25 12 76 0M53 63q27 9 63-1" />
          <path d="M68 78v2m27-3q4-4 9 .5M75 87q8 8 18-.5" />
          <path d="M66 36c10-9-8-14 2-23m18 22c11-13-10-18-2-30m17 30c9-8-6-15 3-21" />
        </g>
        <path
          d="M87 138q29-1 69-6c23-21 35 10 6 6-5-1-49 7-73 6q-7 0-2-6Z"
          fill="var(--pip-paper)"
        />
        <path d="M28 30q6 16 13 15-11 2-14 14 0-12-12-15 12-2 13-14Zm120-4-.5 14m-6-7 14 2m11 46 9-5m-11 14 12 2" />
      </svg>
    </div>
  )
}
