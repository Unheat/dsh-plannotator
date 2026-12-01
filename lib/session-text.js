/**
 * Latest rendered assistant prose from the live session log.
 * @module dsh-plannotator/lib/session-text
 */

/**
 * @typedef {object} SessionTextEvent
 * @property {string} [type]
 * @property {{ message?: { content?: unknown } }} [data]
 */

/**
 * @typedef {object} SessionAgent
 * @property {{ events?: readonly SessionTextEvent[], snapshotEvents?: () => readonly SessionTextEvent[] }} [session]
 */

/**
 * Live session log for an agent.
 *
 * DSH 0.1.2-alpha.4 moved the event log behind `session.snapshotEvents()`
 * and dropped `session.events`, so reading the field alone yields `undefined`
 * and every caller silently sees an empty log. Prefer the accessor, keep the
 * legacy field for older hosts.
 * @param {SessionAgent} [agent]
 * @returns {readonly SessionTextEvent[]}
 */
export function sessionEvents(agent) {
  const session = agent?.session
  if (typeof session?.snapshotEvents === 'function') {
    try {
      const events = session.snapshotEvents()
      if (Array.isArray(events)) return events
    } catch {
      // Fall through to the legacy field.
    }
  }
  return Array.isArray(session?.events) ? session.events : []
}

/**
 * Walks the live session log only — no on-disk transcript parse.
 * @param {readonly SessionTextEvent[] | undefined} events
 * @returns {string | null}
 */
export function lastAssistantText(events) {
  if (!events) return null

  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type !== 'assistant/message') continue
    const text = textFromContent(event.data?.message?.content)
    if (text) return text
  }

  return null
}

/**
 * @param {unknown} content
 * @returns {string | null}
 */
export function textFromContent(content) {
  if (!Array.isArray(content)) return null

  const parts = content.flatMap((block) => {
    if (!block || typeof block !== 'object') return []
    const record = /** @type {{ type?: unknown, text?: unknown }} */ (block)
    if (record.type !== 'text' || typeof record.text !== 'string') return []
    const text = record.text.trim()
    return text ? [text] : []
  })

  return parts.length > 0 ? parts.join('\n\n') : null
}
