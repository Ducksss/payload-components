'use client'

import { usePreviewCheckbox, usePreviewRadioGroup } from '../shared/usePreviewControls'

const sessions = ['Morning', 'Afternoon', 'Full day'] as const
const morning = [
  ['08.00', 'Come in for a sniff'],
  ['09.00', 'Games in the yard'],
  ['11.00', 'Quiet time on the rug'],
]
const afternoon = [
  ['13.00', 'Meet the afternoon crew'],
  ['14.30', 'Find the hidden duck'],
  ['16.30', 'A nose round the herb beds'],
]

export function DayPlanner() {
  const [session, setSession, syncSession] = usePreviewRadioGroup(sessions, 'Full day')
  const [wash, setWash, syncWash] = usePreviewCheckbox()
  const end = session === 'Morning' ? '12.00' : '17.30'
  const pickup = !wash ? end : session === 'Morning' ? '12.30' : '18.00'
  const steps = [
    ...(session === 'Afternoon' ? [] : morning),
    ...(session === 'Full day' ? [['12.00', 'Lunch & a nap']] : []),
    ...(session === 'Morning' ? [] : afternoon),
    ...(wash ? [[end, 'Wash, dry & brush']] : []),
    [pickup, 'Home time!'],
  ]
  return (
    <section className="snout-planner" id="day-plan" aria-labelledby="snout-planner-heading">
      <div>
        <h2 id="snout-planner-heading">Plan a day.</h2>
        <p>Pick a session to see what your dog gets up to and when to come back for them.</p>
        <fieldset ref={syncSession}>
          <legend>Time in the yard</legend>
          <div>
            {sessions.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="snout-session"
                  value={option}
                  checked={session === option}
                  onChange={() => setSession(option)}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="snout-wash">
          <input
            ref={syncWash}
            type="checkbox"
            checked={wash}
            onChange={(event) => setWash(event.target.checked)}
          />
          Add a wash & brush (+30 min)
        </label>
      </div>
      <div className="snout-itinerary">
        <h3>
          {session} {wash ? 'with a wash' : 'in the yard'}
        </h3>
        <ol>
          {steps.map(([time, activity]) => (
            <li key={time}>
              <time dateTime={time.replace('.', ':')}>{time}</time>
              {activity}
            </li>
          ))}
        </ol>
        <p role="status" className="sr-only">
          {session}
          {wash ? ' with a wash' : ''}. Pickup at {pickup.replace('.', ':')}.
        </p>
      </div>
    </section>
  )
}
