import test from 'node:test'
import assert from 'node:assert/strict'

let loaded
globalThis.window = {
  __ModuleLoader__: {
    load(definition) { loaded = definition },
  },
}

const React = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  // Keep the disclosure open so the body is rendered during the test.
  useState: () => [true, () => {}],
}

await import('../client.js')

const plugin = loaded.factory(() => React)

let slotRegistration
const ctx = {
  effect(fn) { fn() },
  locale: {
    register() { return () => {} },
  },
  uiConversation: {
    events: {
      register() { return () => {} },
    },
  },
  slots: {
    inject(_name, fn) { fn() },
    register(_options, component) {
      slotRegistration = component
      return () => {}
    },
  },
}

plugin.apply(ctx)

const render = content => {
  const tree = slotRegistration({
    node: { data: { content, count: 1 } },
    t: key => key,
  })
  return JSON.stringify(tree)
}

test('image blocks render as placeholders instead of base64', () => {
  const rendered = render([{
    type: 'image',
    attachment: { data: 'A'.repeat(4000) },
  }])
  assert.match(rendered, /\[image\]/)
  assert.doesNotMatch(rendered, /AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/)
})

test('file blocks render a readable placeholder', () => {
  const rendered = render([{
    type: 'file',
    attachment: { name: 'report.pdf' },
  }])
  assert.match(rendered, /\[file: report\.pdf\]/)
})
