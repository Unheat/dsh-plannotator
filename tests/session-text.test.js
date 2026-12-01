/**
 * Unit tests for live-session assistant text extraction.
 * @module dsh-plannotator/tests/session-text
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lastAssistantText, sessionEvents } from '../lib/session-text.js'

test('lastAssistantText returns the latest assistant prose from the session log', () => {
  assert.equal(lastAssistantText([
    { type: 'user/message' },
    {
      type: 'assistant/message',
      data: { message: { content: [{ type: 'text', text: 'first' }] } },
    },
    {
      type: 'assistant/message',
      data: { message: { content: [{ type: 'text', text: 'second' }] } },
    },
    { type: 'turn/end' },
  ]), 'second')
})

test('lastAssistantText skips empty or non-text assistant events', () => {
  assert.equal(lastAssistantText([
    { type: 'assistant/message', data: { message: { content: [] } } },
  ]), null)
  assert.equal(lastAssistantText([]), null)
  assert.equal(lastAssistantText(undefined), null)
})

test('sessionEvents prefers the snapshotEvents accessor', () => {
  const agent = {
    session: {
      events: [{ type: 'stale' }],
      snapshotEvents: () => [{ type: 'plan/mode', data: { active: true } }],
    },
  }
  assert.deepEqual(sessionEvents(agent), [{ type: 'plan/mode', data: { active: true } }])
})

test('sessionEvents falls back to the legacy events field', () => {
  const agent = { session: { events: [{ type: 'plan/mode', data: { active: true } }] } }
  assert.deepEqual(sessionEvents(agent), [{ type: 'plan/mode', data: { active: true } }])
})

test('sessionEvents survives a throwing or non-array accessor', () => {
  const throwing = {
    session: {
      events: [{ type: 'plan/mode', data: { active: true } }],
      snapshotEvents: () => {
        throw new Error('session not ready')
      },
    },
  }
  assert.equal(sessionEvents(throwing).length, 1)
  assert.deepEqual(sessionEvents({ session: { snapshotEvents: () => undefined } }), [])
})

test('sessionEvents returns an empty log when there is no session at all', () => {
  assert.deepEqual(sessionEvents(undefined), [])
  assert.deepEqual(sessionEvents({}), [])
  assert.deepEqual(sessionEvents({ session: {} }), [])
})
