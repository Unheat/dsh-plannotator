/**
 * Message attribution for injected plugin notices.
 * @module dsh-plannotator/lib/source
 */

/**
 * Session format v4 rejects the retired `kind: 'plugin'` shape; a plugin must
 * stamp its producer-owned identity into `source.kind` instead.
 */
export const PLUGIN_SOURCE_KIND = 'plugin:dsh-plannotator'

/**
 * @param {string} summary
 * @param {string} text
 * @returns {{ content: Array<{ type: 'text', text: string }>, source: { kind: string, form: 'notice', summary: string } }}
 */
export function pluginNotice(summary, text) {
  return {
    content: [{ type: /** @type {const} */ ('text'), text }],
    source: { kind: PLUGIN_SOURCE_KIND, form: /** @type {const} */ ('notice'), summary },
  }
}
