let manifestCache = null

export async function loadManifest() {
  if (manifestCache) return manifestCache
  const res = await fetch('/widget_definitions/_index.json')
  if (!res.ok) throw new Error('Failed to load widget palette index')
  manifestCache = await res.json()
  return manifestCache
}

export async function loadPaletteExample(file) {
  const res = await fetch(`/widget_definitions/${encodeURIComponent(file)}`)
  if (!res.ok) throw new Error(`Failed to load ${file}`)
  const data = await res.json()
  const ex = data.examples?.[0]
  if (!ex) throw new Error(`${file} has no examples[0]`)
  return {
    file,
    signature: data.signature ?? file,
    example: structuredClone(ex),
  }
}
