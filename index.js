import { buildMessage, selectMessages } from './core.js'

/** Sessions whose latest assistant message contains tool calls. */
const toolPhases = new Map()
/** Messages explicitly inserted into next-step during the current tool phase. */
const selectedMessages = new Map()

/** Stale tool-phase markers expire so a missed lifecycle event cannot leak. */
const TOOL_PHASE_TTL_MS = 30 * 60 * 1000

function sessionKey(session) {
  return String(session?.id ?? '')
}

/** Use the owning Session id, falling back to the Agent id only when needed. */
function agentSessionKey(agent) {
  return String(agent?.session?.id ?? agent?.id ?? '')
}

function clearSession(key) {
  toolPhases.delete(key)
  selectedMessages.delete(key)
}

function markToolPhase(key) {
  toolPhases.set(key, Date.now())
}

function isToolPhaseActive(key) {
  const since = toolPhases.get(key)
  if (since === undefined) return false
  if (Date.now() - since > TOOL_PHASE_TTL_MS) {
    clearSession(key)
    return false
  }
  return true
}

function rememberSelected(key, messages) {
  if (!isToolPhaseActive(key)) return
  let ids = selectedMessages.get(key)
  if (ids === undefined) {
    ids = new Set()
    selectedMessages.set(key, ids)
  }
  for (const message of messages) {
    if (typeof message?.id === 'string') ids.add(message.id)
  }
}

export function apply(ctx) {
  // A tool phase starts as soon as the assistant has called a tool, including
  // the short window before tools/execute begins. It lasts until the turn
  // closes or until a pre-step actually wraps explicitly selected next-step
  // messages; an empty enter pre-step inside the phase keeps it alive.
  ctx.on('session/event', (session, event) => {
    const key = sessionKey(session)
    if (event.type === 'assistant/message') {
      const content = event.data.message?.content
      if (Array.isArray(content) && content.some(block => block?.type === 'tool-call')) {
        markToolPhase(key)
      }
      return
    }
    if (event.type === 'tool/call') {
      markToolPhase(key)
      return
    }
    if (event.type === 'agent/inbox/spliced') {
      if (event.data.target === 'next-step') rememberSelected(key, event.data.inserted)
      return
    }
    if (event.type === 'turn/end' || event.type === 'session/end-seed') {
      clearSession(key)
    }
  })

  ctx.on('agent/pre-step', async (payload, next) => {
    const key = agentSessionKey(payload.agent)
    const decision = await next()

    // Never leave a phase marker behind when this step does not enter.
    if (decision.kind !== 'enter') {
      clearSession(key)
      return decision
    }
    if (!isToolPhaseActive(key)) return decision

    const selectedIds = new Set(selectedMessages.get(key) ?? [])
    const selected = selectMessages(decision.messages, selectedIds)

    // An enter pre-step with nothing selected still sits inside an ongoing
    // tool phase (the model may call another tool after this step). Keep the
    // marker so a message the user sends immediately after this step is still
    // captured; only a step that wraps input ends this phase.
    if (selected.length === 0) return decision
    clearSession(key)

    const combined = buildMessage(selected)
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
    clearSession(agentSessionKey(agent))
  })

  ctx.on('agent/disposed', ({ agent }) => {
    clearSession(agentSessionKey(agent))
  })
}
