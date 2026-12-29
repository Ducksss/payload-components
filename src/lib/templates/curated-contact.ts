import type { ContactRoutingFormDemoContent } from '../demo-content'

// A showcase channel can be a street address or an emergency instruction.
// Only link values that match a supported contact type. The installed block
// validates and normalizes the actual href at save and render time.
function channelType(value: string) {
  if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value.trim())) return 'email'
  if (/^\+?\d{7,15}$/.test(value.replace(/[\s().-]/g, ''))) return 'phone'
  return 'text'
}

function inputModel(key: string, position: number, last: boolean) {
  // All current concepts end with a free-form message. Keep other prompts
  // as plain text unless the wording unambiguously calls for a native type.
  if (last) return { inputType: 'textarea', fieldName: 'message' }
  if (/^(work )?email\b/.test(key)) return { inputType: 'email', fieldName: 'email' }
  if (/^phone\b/.test(key)) return { inputType: 'tel', fieldName: 'phone' }
  if (/^(your )?name$/.test(key)) return { inputType: 'text', fieldName: 'name' }
  if (key === 'company') return { inputType: 'text', fieldName: 'organization' }
  if (key === 'date of birth') return { inputType: 'date', fieldName: 'birthDate' }
  if (key === 'the date') return { inputType: 'date', fieldName: 'date' }
  return { inputType: 'text', fieldName: `field${position}` }
}

export function adaptContact(content: ContactRoutingFormDemoContent) {
  const {
    channels,
    description,
    eyebrow,
    formDescription,
    formLabels,
    formTitle,
    submitLabel,
    title,
  } = content
  return {
    channels: channels.map((channel) => ({ ...channel, type: channelType(channel.value) })),
    description,
    eyebrow,
    formDescription,
    customFields: formLabels.map((label, index) => ({
      label,
      ...inputModel(label.trim().toLowerCase(), index + 1, index === formLabels.length - 1),
      isRequired: false,
    })),
    formTitle,
    submitLabel,
    title,
  }
}
