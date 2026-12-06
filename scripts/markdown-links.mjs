/** @param {string} markdown */
export function markdownBody(markdown) {
  const body = markdown
    .replace(/^---\r?\n.*?\n---[\t ]*(?:\r?\n|$)/s, '\n')
  let fence = ''
  const lines = body.split(/\r?\n/).map((line) => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1]
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) {
        fence = ''
      }
      return ''
    }
    if (marker) {
      fence = marker
      return ''
    }
    return line
  })
  return lines.join('\n').replace(/<!--.*?(?:-->|$)/gs, '')
}

/** @param {string} body */
export function inlineMarkdownLinks(body) {
  return Array.from(body.matchAll(/\[[^\]]*\]\((<[^>]+>|[^\s)]+)(?:\s+"[^"]*")?\)/g), (match) => match[1].replace(/^<|>$/g, ''))
}
