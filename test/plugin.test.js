import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { apply } from '../index.js'

const handlers = new Map()
const ctx = {
  on(name, handler) {
    handlers.set(name, handler)
  },
}

apply(ctx)

const emit = (session, event) => handlers.get('session/event')(session, event)
const preStep = (agent, decision) => handlers.get('agent/pre-step')({ agent }, async () => decision)

const userMessage = id => ({
  id,
  role: 'user',
  content: [{ type: 'text', text: `message ${id}` }],
  source: { kind: 'user' },
})

function startToolPhase(session, agent) {
  emit(session, {
    type: 'assistant/message',
    data: { message: { content: [{ type: 'tool-call', id: 'call-1', name: 'read' }] } },
  })
  return agent
}

test('wraps only messages explicitly inserted into next-step during the tool phase', async () => {
  const sessionId = `session-${randomUUID()}`
  const session = { id: sessionId }
  // Deliberately use an Agent id different from the Session id.
  const agent = { id: `agent-${randomUUID()}`, session }
  startToolPhase(session, agent)
  const selected = userMessage('selected-1')
  const unrelated = userMessage('unrelated-1')
  emit(session, {
    type: 'agent/inbox/spliced',
    data: { target: 'next-step', inserted: [selected] },
  })

  const result = await preStep(agent, {
    kind: 'enter',
    messages: [selected, unrelated],
  })
  assert.equal(result.messages.some(message => message.id === 'selected-1'), false)
  assert.equal(result.messages.some(message => message.id === 'unrelated-1'), true)
  const injected = result.messages.find(message => message.source?.kind === 'append-instant-request')
  assert.ok(injected)
  assert.equal(injected.source.count, 1)
})

test('a rejected pre-step clears the tool-phase marker', async () => {
  const session = { id: `session-${randomUUID()}` }
  const agent = { id: `agent-${randomUUID()}`, session }
  startToolPhase(session, agent)
  const rejected = await preStep(agent, { kind: 'reject' })
  assert.deepEqual(rejected, { kind: 'reject' })

  const late = userMessage('late-1')
  emit(session, {
    type: 'agent/inbox/spliced',
    data: { target: 'next-step', inserted: [late] },
  })
  const result = await preStep(agent, { kind: 'enter', messages: [late] })
  assert.equal(result.messages.some(message => message.id === 'late-1'), true)
  assert.equal(result.messages.some(message => message.source?.kind === 'append-instant-request'), false)
})

test('next-turn insertions are not treated as immediate sends', async () => {
  const session = { id: `session-${randomUUID()}` }
  const agent = { id: `agent-${randomUUID()}`, session }
  startToolPhase(session, agent)
  const waiting = userMessage('waiting-1')
  emit(session, {
    type: 'agent/inbox/spliced',
    data: { target: 'next-turn', inserted: [waiting] },
  })
  const result = await preStep(agent, { kind: 'enter', messages: [waiting] })
  assert.equal(result.messages.some(message => message.id === 'waiting-1'), true)
  assert.equal(result.messages.some(message => message.source?.kind === 'append-instant-request'), false)
})

test('an empty enter pre-step keeps the tool phase marker alive', async () => {
  const session = { id: `session-${randomUUID()}` }
  const agent = { id: `agent-${randomUUID()}`, session }
  startToolPhase(session, agent)
  // A step that enters with no selected messages sits inside the tool phase.
  // It must not clear the marker, or a message sent right after this step
  // (but before the next tool call re-marks it) would be lost.
  await preStep(agent, { kind: 'enter', messages: [] })

  const late = userMessage('late-1')
  emit(session, {
    type: 'agent/inbox/spliced',
    data: { target: 'next-step', inserted: [late] },
  })
  const result = await preStep(agent, { kind: 'enter', messages: [late] })
  assert.equal(result.messages.some(message => message.id === 'late-1'), false)
  const injected = result.messages.find(message => message.source?.kind === 'append-instant-request')
  assert.ok(injected)
  assert.equal(injected.source.count, 1)
})
