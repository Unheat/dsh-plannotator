/**
 * Guard against reintroducing the session-format-v4 source shape.
 * @module dsh-plannotator/tests/source-format
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PLUGIN_SOURCE_KIND, pluginNotice } from '../lib/source.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (name) => fs.readFileSync(path.join(root, 'lib', name), 'utf8')

test('plugin notices carry the producer-owned source kind', () => {
  const notice = pluginNotice('Plan approved with notes', 'body')
  assert.equal(notice.source.kind, PLUGIN_SOURCE_KIND)
  assert.equal(notice.source.kind, 'plugin:dsh-plannotator')
  assert.equal(notice.source.form, 'notice')
  assert.equal('plugin' in notice.source, false)
  assert.deepEqual(notice.content, [{ type: 'text', text: 'body' }])
})

test('message builders never hand-roll the retired kind: "plugin" source', () => {
  for (const file of ['plan.js', 'commands.js']) {
    const code = read(file)
    assert.doesNotMatch(code, /kind:\s*(?:\/\*\*.*?\*\/\s*)?\(?\s*['"]plugin['"]/)
    assert.match(code, /pluginNotice\(/, file + ' must build notices through lib/source.js')
  }
})
