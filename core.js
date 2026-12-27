import { randomUUID } from 'node:crypto'

export const APPEND_KIND = 'append-instant-request'

/**
 * Build the model-facing content for one append-info injection.
 * The wording is intentionally neutral: this context is not proof that the
 * selected messages are a new task, only that they arrived while waiting.
 */
export function buildContent(messages) {
  const content = [{
    type: 'text',
    text: [
      'The user added the following messages while waiting.',
      'If they conflict with work already completed, follow the latest requirements.',
      '',
    ].join('\n'),
  }]
  messages.forEach((message, index) => {
    const blocks = Array.isArray(message.content) ? message.content : []
    const text = blocks
      .filter(block => block?.type === 'text' && typeof block.text === 'string')
      .map(block => block.text)
      .join('\n')
    content.push({ type: 'text', text: `[${index + 1}] ${text}\n` })
    for (const block of blocks) {
      if (block?.type !== 'text') content.push(block)
    }
  })
  return content
}

export function buildMessage(messages) {
  return {
    id: randomUUID(),
    role: 'user',
    content: buildContent(messages),
    source: {
      kind: APPEND_KIND,
      form: 'notice',
      summary: `Sent ${messages.length} queued message(s) immediately`,
      count: messages.length,
      messageIds: messages.map(message => message.id),
    },
  }
}

/** Keep only messages explicitly recorded from the next-step inbox. */
export function selectMessages(messages, selectedIds) {
  return messages.filter(message => selectedIds.has(message.id))
}
