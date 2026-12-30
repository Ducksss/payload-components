import React from 'react'

import type { ContactRoutingFormBlock as ContactRoutingFormBlockData } from '@/payload-types'

import { getSafeContactHref } from '@/blocks/shared/contactUrls'
import { getSafeFormAction } from '@/blocks/shared/safeUrls'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/utilities/ui'

// Layout adapted from tailark/blocks (MIT) — re-implemented as a Payload block.

type Props = ContactRoutingFormBlockData & {
  id?: string
  className?: string
  disableInnerContainer?: boolean
}

export const ContactRoutingFormBlock: React.FC<Props> = ({
  action,
  channels,
  className,
  customFields,
  description,
  disableInnerContainer,
  eyebrow,
  formDescription,
  formLabels,
  formTitle,
  id,
  submitLabel,
  title,
}) => {
  const fieldPrefix = React.useId()
  const formAction = getSafeFormAction(action)
  // Existing inquiries keep the same POST keys and required fields.
  const fields = customFields?.length ? customFields : [
    { fieldName: 'name', label: formLabels?.name || 'Name', inputType: 'text', isRequired: true },
    { fieldName: 'email', label: formLabels?.email || 'Email', inputType: 'email', isRequired: true },
    { fieldName: 'organization', label: formLabels?.organization || 'Organization', inputType: 'text', isRequired: false },
    { fieldName: 'phone', label: formLabels?.phone || 'Phone', inputType: 'tel', isRequired: false },
    { fieldName: 'message', label: formLabels?.message || 'Message', inputType: 'textarea', isRequired: true },
  ]

  const formFields = (
    <fieldset className="contents" disabled={!formAction} aria-label={formTitle}>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ fieldName, inputType, isRequired, label }, index) => {
          const multiline = inputType === 'textarea'
          const controlId = `${fieldPrefix}-${index}`
          const autoComplete =
            inputType === 'email' || inputType === 'tel' ? inputType
              : fieldName === 'name' || fieldName === 'organization' ? fieldName
              : undefined
          return (
            <div
              className={multiline ? 'flex flex-col gap-2 sm:col-span-2' : 'flex flex-col gap-2'}
              key={fieldName}
            >
              <label className="text-sm font-medium text-foreground" htmlFor={controlId}>
                {label}
              </label>
              {multiline ? (
                <Textarea id={controlId} name={fieldName} required={Boolean(isRequired)} rows={6} />
              ) : (
                <Input
                  autoComplete={autoComplete}
                  id={controlId}
                  inputMode={inputType === 'tel' ? 'tel' : undefined}
                  name={fieldName}
                  required={Boolean(isRequired)}
                  type={inputType}
                />
              )}
            </div>
          )
        })}
      </div>
      <Input
        aria-hidden="true"
        autoComplete="off"
        className="absolute left-0 top-0 size-px opacity-0"
        name="website"
        tabIndex={-1}
        type="text"
      />
      <Button className="w-full sm:w-fit" type="submit">
        {submitLabel || 'Send inquiry'}
      </Button>
    </fieldset>
  )

  return (
    <section className={cn('container', className)} id={id ? `block-${id}` : undefined}>
      <div className="overflow-hidden rounded-frame border border-border/70 bg-card/35 px-6 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div
          className={cn('flex flex-col gap-10', {
            'mx-auto max-w-6xl': !disableInnerContainer,
          })}
        >
          <div className="flex max-w-3xl flex-col gap-4">
            {eyebrow ? (
              <Badge variant="outline" className="w-fit rounded-full px-3 py-1 uppercase tracking-eyebrow">
                {eyebrow}
              </Badge>
            ) : null}

            <h2 className="text-4xl font-medium tracking-display text-balance sm:text-5xl">{title}</h2>
            {description ? (
              <p className="text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
            ) : null}
          </div>

          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <address className="not-italic">
              {channels && channels.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {channels.map((channel, index) => {
                    const href = getSafeContactHref(channel.type, channel.value)

                    return (
                      <div
                        key={channel.id ?? `${channel.label}-${index}`}
                        className="rounded-panel border border-border/70 bg-background/70 p-5"
                      >
                        <p className="text-sm font-medium text-foreground">{channel.label}</p>
                        {href ? (
                          <a className="mt-2 block break-words text-base text-primary underline-offset-4 hover:underline" href={href}>
                            {channel.value}
                          </a>
                        ) : (
                          <span className="mt-2 block break-words text-base text-muted-foreground">
                            {channel.value}
                          </span>
                        )}
                        {channel.description ? (
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {channel.description}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              ) : null}
            </address>

            <div className="rounded-panel border border-border/70 bg-background/85 p-6 sm:p-8">
              <div className="mb-6 flex flex-col gap-2">
                <h3 className="text-2xl font-medium tracking-title text-foreground">{formTitle}</h3>
                {formDescription ? (
                  <p className="text-sm leading-6 text-muted-foreground">{formDescription}</p>
                ) : null}
              </div>

              {formAction ? (
                <form action={formAction} className="relative flex flex-col gap-5" method="post">
                  {formFields}
                </form>
              ) : (
                <div className="relative flex flex-col gap-5">{formFields}</div>
              )}

              {!formAction ? (
                <p className="mt-4 text-sm text-destructive" role="status">
                  Configure a valid same-origin form action before publishing.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
