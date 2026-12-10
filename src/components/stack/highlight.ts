type Edge = { from: string; to: string }

/** Places are the jobs and schools ('role:*', 'school:*'); every other node is a skill. */
export const isPlace = (id: string) => id.startsWith('role:') || id.startsWith('school:')

/**
 * Which list chips light up for the active node. A place lights only itself;
 * a skill lights itself, its neighbour skills and the places it was used at.
 */
export function highlighter(active: string | null, edges: readonly Edge[]): (id: string) => boolean {
  if (!active) return () => false
  if (isPlace(active)) return (id) => id === active
  const lit = new Set([active])
  for (const e of edges) {
    if (e.from === active) lit.add(e.to)
    else if (e.to === active) lit.add(e.from)
  }
  return (id) => lit.has(id)
}
