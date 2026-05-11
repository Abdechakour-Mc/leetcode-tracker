export function parseLeetCodeUrl(url) {
  if (!url || typeof url !== 'string') {
    return { slug: null, leetcodeId: null, normalized: '' }
  }
  let u = url.trim()
  if (!u) return { slug: null, leetcodeId: null, normalized: '' }
  try {
    const parsed = new URL(u.startsWith('http') ? u : `https://${u}`)
    const host = parsed.hostname.replace(/^www\./, '')
    if (!host.includes('leetcode.com')) {
      return { slug: null, leetcodeId: null, normalized: parsed.href }
    }
    const path = parsed.pathname.replace(/\/+$/, '')
    const match = path.match(/\/problems\/([^/]+)/)
    const slug = match ? match[1] : null
    const numMatch = slug && /^\d+$/.test(slug) ? slug : null
    const leetcodeId = numMatch ? parseInt(numMatch, 10) : null
    const normalized = slug
      ? `${parsed.protocol}//${parsed.host}/problems/${slug}/`
      : parsed.href
    return { slug, leetcodeId, normalized }
  } catch {
    return { slug: null, leetcodeId: null, normalized: u }
  }
}

export function findProblemByUrlOrSlug(problems, url) {
  const { slug, normalized } = parseLeetCodeUrl(url)
  if (!slug && !normalized) return null
  return (
    problems.find((p) => {
      if (slug && p.slug === slug) return true
      if (normalized && p.url) {
        try {
          const pu = new URL(p.url)
          const nu = new URL(normalized)
          return pu.pathname.replace(/\/$/, '') === nu.pathname.replace(/\/$/, '')
        } catch {
          return false
        }
      }
      return false
    }) ?? null
  )
}
