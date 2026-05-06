const MAX_SLUG_BODY = 60
const ID_SUFFIX_LEN = 6
const COMBINING_DIACRITICS = new RegExp("[\\u0300-\\u036f]", "g")

export function sessionFolderSlug(session: {
  id: string
  title: string
}): string {
  const body = session.title
    .normalize("NFKD")
    .replace(COMBINING_DIACRITICS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_BODY)
    .replace(/-+$/g, "")

  const suffix = session.id.slice(0, ID_SUFFIX_LEN) || "anon"
  if (!body) return `session-${suffix}`
  return `${body}-${suffix}`
}

export function recordingFilepath(slug: string, idx: number): string {
  return `lumora/${slug}/recording_${idx}.mp4`
}
