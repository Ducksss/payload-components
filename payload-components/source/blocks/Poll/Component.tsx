'use client'

import React, { useEffect, useId, useState } from 'react'
import type { PollBlock as PollBlockData } from '@/payload-types'

import { isRecord, savedOptions, snapshot, validID, validOptions, validQuestion } from './model'

type Props = PollBlockData & {
  className?: string
  disableInnerContainer?: boolean
}

type Result = { choice: string | null; counts: number[] }
class BallotError extends Error {}

function voteCount(count: number) {
  return count + (count === 1 ? ' vote' : ' votes')
}

async function requestBallot(
  pollID: string,
  revision: string,
  length: number,
  signal: AbortSignal,
  optionID?: string,
): Promise<Result> {
  const slug = window.location.pathname.match(/\/posts\/([^/]+)\/?$/)?.[1]
  if (!slug) throw new BallotError('Voting is available on the published post.')

  const response = await fetch('/api/poll-votes/ballot', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postSlug: decodeURIComponent(slug),
      pollID,
      snapshot: revision,
      optionID,
    }),
    signal,
  })
  if (response.status === 403) throw new BallotError('Allow cookies and reload the post to vote.')
  if (response.status === 404) throw new BallotError('This poll is not available.')
  if (response.status === 409) throw new BallotError('The poll changed. Reload the post to vote.')
  const result: unknown = response.ok ? await response.json() : null
  if (
    !isRecord(result) ||
    !(result.choice === null || validID(result.choice)) ||
    (optionID && !result.choice) ||
    !Array.isArray(result.counts) ||
    result.counts.length !== length ||
    !result.counts.every((count) => Number.isSafeInteger(count) && count >= 0)
  ) {
    throw new BallotError('Could not confirm the result. Please retry.')
  }
  return { choice: result.choice, counts: result.counts }
}

export function PollBlock({ className, disableInnerContainer, id, options, question }: Props) {
  if (!validQuestion(question) || !validOptions(options)) return null
  const revision = validID(id) && savedOptions(options) ? snapshot(question, options) : null

  return (
    <div
      className={[!disableInnerContainer && 'container', className].filter(Boolean).join(' ')}
      id={validID(id) ? 'block-' + id : undefined}
    >
      <Ballot
        key={JSON.stringify([id, revision])}
        pollID={id}
        options={options}
        question={question}
        revision={revision}
      />
    </div>
  )
}

function Ballot({
  pollID,
  options,
  question,
  revision,
}: Pick<PollBlockData, 'question' | 'options'> & {
  pollID?: string | null
  revision: string | null
}) {
  const name = useId()
  const [selected, setSelected] = useState('')
  const [result, setResult] = useState<Result>()
  const [error, setError] = useState('')
  const [request, setRequest] = useState<{ optionID?: string } | null>(revision ? {} : null)
  const busy = Boolean(request)
  const voted = Boolean(result?.choice)
  const total = result?.counts.reduce((sum, count) => sum + count, 0) ?? 0
  const percentOfTotal = (count: number) => (total ? Math.round((count * 100) / total) : 0)

  useEffect(() => {
    if (!request || !pollID || !revision) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    let active = true
    const send = () =>
      requestBallot(pollID, revision, options.length, controller.signal, request.optionID)
    // Serialize first reads across tabs so concurrent polls share the first cookie.
    async function run() {
      try {
        const next =
          navigator.locks && !request?.optionID
            ? await navigator.locks.request('pc-poll', { signal: controller.signal }, send)
            : await send()
        if (active) setResult(next)
      } catch (reason) {
        if (active)
          setError(
            reason instanceof BallotError
              ? reason.message
              : 'Could not confirm the result. Please retry.',
          )
      } finally {
        window.clearTimeout(timeout)
        if (active) setRequest(null)
      }
    }
    void run()
    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [pollID, revision, options.length, request])

  const locked = busy || !result || voted || Boolean(error)
  const submitDisabled = busy || !revision || (!error && !voted && !selected)
  let message = voted ? 'Vote recorded' : 'Choose one option'
  if (!revision) message = 'Voting unavailable.'
  else if (error) message = error
  else if (busy) message = request?.optionID ? 'Saving vote...' : 'Loading results...'

  return (
    <form
      aria-labelledby={name}
      className="not-prose mx-auto max-w-2xl rounded-frame border border-border bg-card p-5 text-card-foreground sm:p-8"
      onSubmit={(event) => {
        event.preventDefault()
        if (submitDisabled) return
        // Enter on a radio submits the form. Move focus before locking the fieldset.
        const form = event.currentTarget
        if (form.querySelector('input:focus'))
          form.querySelector('button')?.focus({ preventScroll: true })
        setError('')
        setRequest({ optionID: !voted && selected ? selected : undefined })
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
        <span className="font-mono uppercase">Reader poll</span>
        <span className="tabular-nums">{result ? voteCount(total) : null}</span>
      </div>
      <fieldset className="min-w-0" disabled={locked}>
        <legend
          id={name}
          className="mb-5 w-full break-words text-xl font-semibold leading-snug sm:text-2xl"
        >
          {question}
        </legend>
        <div className="grid gap-3">
          {options.map((option, index) => {
            const count = result?.counts[index] ?? 0
            const percent = percentOfTotal(count)
            const chosen = (result?.choice || selected) === option.id
            return (
              <label
                key={option.label}
                className={[
                  'relative flex min-h-12 items-center gap-3 overflow-hidden rounded-md border px-4 py-3 text-sm has-enabled:cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring',
                  chosen ? 'border-primary' : 'border-border',
                ].join(' ')}
              >
                <span
                  aria-hidden="true"
                  className={[
                    'absolute inset-y-0 start-0',
                    chosen ? 'bg-success/25' : 'bg-primary/10',
                  ].join(' ')}
                  style={{ width: percent + '%' }}
                />
                <input
                  className="relative size-4 shrink-0 accent-primary"
                  type="radio"
                  name={name}
                  value={option.id ?? ''}
                  checked={chosen}
                  onChange={() => setSelected(option.id ?? '')}
                />
                <span className="relative min-w-0 flex-1 break-words font-medium">
                  {option.label}
                  {chosen && voted ? (
                    <span className="ms-2 text-xs text-muted-foreground">Your vote</span>
                  ) : null}
                </span>
                {result ? (
                  <span className="relative shrink-0 font-mono tabular-nums">
                    <span className="sr-only">{voteCount(count)}, </span>
                    {percent}%
                  </span>
                ) : null}
              </label>
            )
          })}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span
          aria-atomic="true"
          className="text-sm text-muted-foreground"
          id={name + '-status'}
          role="status"
        >
          {message}
          {result && !busy && !error ? (
            <span className="sr-only">
              . {voteCount(total)} total.
              {options.map(({ id, label }, index) => {
                const count = result.counts[index]
                return (
                  <span key={label}>
                    {' '}
                    {label}: {voteCount(count)}, {percentOfTotal(count)}%.
                    {id === result.choice ? ' Your vote.' : null}
                  </span>
                )
              })}
            </span>
          ) : null}
        </span>
        <button
          aria-describedby={name + '-status'}
          aria-disabled={submitDisabled}
          className="min-h-11 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          style={submitDisabled ? { opacity: 0.5 } : undefined}
          type="submit"
        >
          {error ? 'Retry' : voted ? 'Refresh results' : 'Vote'}
        </button>
      </div>
    </form>
  )
}
