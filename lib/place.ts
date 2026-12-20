// One place label from city / state-or-region / country, for any country (region is optional).
export function placeLabel(...parts: Array<string | null | undefined>): string | null {
  const label = parts.map((part) => part?.trim()).filter(Boolean).join(', ')
  return label || null
}
