import { randomUUID } from 'node:crypto'

const APPEND_KIND = 'append-instant-request'

/** Sessions whose latest assistant message contains tool calls. */
const toolPhases = new Set()

function agentKey(agent) {
  return String(agent?.id ?? '')
}

function buildContent(messages) {
  const content = [{
    type: 'text',
    text: [
      'The user selected the following queued messages to send immediately, in the order they were selected.',
      'Treat them as additional requirements for the current task and take them into account in your next step.',
      'Do not repeat work that is already complete.',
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

function buildMessage(messages) {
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

export function apply(ctx) {
  // A tool phase starts as soon as the assistant has called a tool, including
  // the short window before tools/execute begins. It lasts until the next
  // pre-step, when explicitly selected next-step messages are appended.
  ctx.on('session/event', (session, event) => {
    const key = String(session.id)
    if (event.type === 'assistant/message') {
      const content = event.data.message?.content
      if (Array.isArray(content) && content.some(block => block?.type === 'tool-call')) {
        toolPhases.add(key)
      }
      return
    }
    if (event.type === 'tool/call') {
      toolPhases.add(key)
      return
    }
    if (event.type === 'turn/end' || event.type === 'session/end-seed') {
      toolPhases.delete(key)
    }
  })

  ctx.on('agent/pre-step', async (payload, next) => {
    const decision = await next()
    if (decision.kind !== 'enter') return decision
    const key = agentKey(payload.agent)
    if (!toolPhases.has(key)) return decision
    toolPhases.delete(key)

    // Messages selected with the queue row's send/steer action were claimed
    // from next-step before this waterfall. Their claim order is the click
    // order. Unselected next-turn messages stay in the waiting queue.
    const selected = decision.messages.filter(message => message?.source?.kind === 'user')
    if (selected.length === 0) return decision

    const combined = buildMessage(selected)
    const selectedIds = new Set(selected.map(message => message.id))
    return {
      ...decision,
      messages: [
        ...decision.messages.filter(message => !selectedIds.has(message.id)),
        combined,
      ],
    }
  })

  // No selected messages means the turn may close normally; the untouched
  // next-turn queue then opens the next turn as usual.
  ctx.on('agent/turn-stopping', ({ agent }) => {
    toolPhases.delete(agentKey(agent))
  })

  ctx.on('agent/disposed', ({ agent }) => {
    toolPhases.delete(agentKey(agent))
  })
}
