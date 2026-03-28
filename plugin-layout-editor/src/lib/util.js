export function deepClone(obj) {
  return structuredClone(obj)
}

export function defaultStyle() {
  return {
    'font.size': 'medium',
    'h.gap': 8,
    'v.gap': 8,
    'row.height': 85,
  }
}
