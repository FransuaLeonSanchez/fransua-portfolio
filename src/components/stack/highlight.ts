type Edge = { from: string; to: string }

/** Places are the jobs and schools ('role:*', 'school:*'); every other node is a skill. */
export const isPlace = (id: string) => id.startsWith('role:') || id.startsWith('school:')

/**
 * First-level relations of the active node, shared by the list and the graph.
 * A place brings its skills but never another place; a skill brings every neighbour
 * (related skills and the places it was used at).
 */
export function related(active: string | null, edges: readonly Edge[]): Set<string> {
  const out = new Set<string>()
  if (!active) return out
  const place = isPlace(active)
  for (const e of edges) {
    const other = e.from === active ? e.to : e.to === active ? e.from : null
    if (other && !(place && isPlace(other))) out.add(other)
  }
  return out
}

export type Lit = 'focus' | 'rel' | undefined

/** How each list chip is lit: the active node itself, one of its relations, or not at all. */
export function highlighter(active: string | null, edges: readonly Edge[]): (id: string) => Lit {
  const rel = related(active, edges)
  return (id) => (id === active ? 'focus' : rel.has(id) ? 'rel' : undefined)
}
