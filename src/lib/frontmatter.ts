const FRONTMATTER_RE = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/

export function parseFrontmatter(raw: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = raw.match(FRONTMATTER_RE)
  if (!match) {
    return { frontmatter: {}, body: raw }
  }
  const fm = parseYaml(match[1])
  return { frontmatter: fm, body: match[2] }
}

export function stringifyFrontmatter(
  frontmatter: Record<string, unknown>,
  body: string,
): string {
  const fm = serializeYaml(frontmatter)
  return `---\n${fm}---\n${body}`
}

function parseYaml(text: string): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx === -1) continue
    const key = trimmed.slice(0, colonIdx).trim()
    let value = trimmed.slice(colonIdx + 1).trim()
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1)
      result[key] = value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
    } else if (value === 'true' || value === 'false') {
      result[key] = value === 'true'
    } else if (!isNaN(Number(value)) && value !== '') {
      result[key] = Number(value)
    } else {
      result[key] = value.replace(/^['"]|['"]$/g, '')
    }
  }
  return result
}

function serializeYaml(obj: Record<string, unknown>): string {
  return Object.entries(obj)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const items = value.map((v) => JSON.stringify(v)).join(', ')
        return `${key}: [${items}]`
      }
      if (typeof value === 'string' && /[\s:]/.test(value)) {
        return `${key}: "${value}"`
      }
      return `${key}: ${value}`
    })
    .join('\n')
}
