import test from 'node:test'
import assert from 'node:assert/strict'
import { buildContent, buildMessage, selectMessages } from '../core.js'

const textOf = content => content
  .filter(block => block.type === 'text')
  .map(block => block.text)
  .join('\n')

test('buildContent preserves message order and uses neutral wording', () => {
  const content = buildContent([
    { id: 'a', content: [{ type: 'text', text: 'first' }] },
    { id: 'b', content: [{ type: 'text', text: 'second' }] },
  ])
  const text = textOf(content)
  assert.match(text, /The user added the following messages while waiting\./)
  assert.doesNotMatch(text, /Do not repeat work/)
  assert.ok(text.indexOf('[1] first') < text.indexOf('[2] second'))
})

test('buildContent keeps non-text blocks in the model content', () => {
  const content = buildContent([
    {
      id: 'a',
      content: [
        { type: 'text', text: 'look' },
        { type: 'image', attachment: { attachmentId: 'img', mediaType: 'image/png', bytes: 1, width: 1, height: 1 } },
      ],
    },
  ])
  assert.ok(content.some(block => block.type === 'image'))
})

test('buildMessage records count and selected message ids', () => {
  const message = buildMessage([
    { id: 'a', content: [{ type: 'text', text: 'first' }] },
    { id: 'b', content: [{ type: 'text', text: 'second' }] },
  ])
  assert.equal(message.source.kind, 'append-instant-request')
  assert.equal(message.source.count, 2)
  assert.deepEqual(message.source.messageIds, ['a', 'b'])
})

test('selectMessages only keeps explicitly selected ids', () => {
  const messages = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  assert.deepEqual(selectMessages(messages, new Set(['c', 'a'])), [{ id: 'a' }, { id: 'c' }])
  assert.deepEqual(selectMessages(messages, new Set()), [])
})
