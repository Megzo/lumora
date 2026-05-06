import { describe, expect, it } from "vitest"

import { recordingFilepath, sessionFolderSlug } from "./recordingNaming"

describe("sessionFolderSlug", () => {
  it("slugifies a plain ASCII title", () => {
    expect(sessionFolderSlug({ id: "abc123xyz", title: "Great Physics 101" }))
      .toBe("great-physics-101-abc123")
  })

  it("strips diacritics", () => {
    expect(sessionFolderSlug({ id: "abc123xyz", title: "Café Crémé" }))
      .toBe("cafe-creme-abc123")
  })

  it("falls back when the title is empty", () => {
    expect(sessionFolderSlug({ id: "abc123xyz", title: "" }))
      .toBe("session-abc123")
  })

  it("falls back when the title has no slug-able characters", () => {
    expect(sessionFolderSlug({ id: "abc123xyz", title: "—///" }))
      .toBe("session-abc123")
  })

  it("truncates very long titles and trims trailing dashes", () => {
    const title = "x".repeat(40) + " " + "y".repeat(40)
    const slug = sessionFolderSlug({ id: "abc123xyz", title })
    expect(slug.endsWith("-abc123")).toBe(true)
    expect(slug.length).toBeLessThanOrEqual(60 + "-abc123".length)
    expect(slug).not.toMatch(/--/)
  })

  it("disambiguates same-titled sessions via the id suffix", () => {
    const a = sessionFolderSlug({ id: "aaaaaa01", title: "Same Title" })
    const b = sessionFolderSlug({ id: "bbbbbb02", title: "Same Title" })
    expect(a).not.toBe(b)
    expect(a).toBe("same-title-aaaaaa")
    expect(b).toBe("same-title-bbbbbb")
  })
})

describe("recordingFilepath", () => {
  it("builds a deterministic path under the session folder", () => {
    expect(recordingFilepath("great-physics-abc123", 1))
      .toBe("lumora/great-physics-abc123/recording_1.mp4")
    expect(recordingFilepath("great-physics-abc123", 7))
      .toBe("lumora/great-physics-abc123/recording_7.mp4")
  })
})
