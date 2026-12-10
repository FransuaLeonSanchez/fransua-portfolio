import type { Lang } from '../../i18n'
import { clusters, stackText, VISIBLE_PER_CLUSTER, type GraphNode } from '../../data/skills'
import { chipFor, type ChipCtx } from './Chip'
import MoreChips from './MoreChips'

type Props = { nodes: GraphNode[]; lang: Lang; ctx: ChipCtx }

/** Skills grouped by cluster (the rest of each group behind a "+k" chip), then the places. */
export default function SkillList({ nodes, lang, ctx }: Props) {
  const t = stackText[lang]
  const places = nodes.filter((n) => n.tier === 1)
  return (
    <div className="stack__list">
      {clusters.map((c) => {
        const skills = nodes.filter((n) => n.cluster === c.id && n.tier === 3)
        // never fold a single chip: "+1" takes the same room as the chip itself
        const cut = skills.length > VISIBLE_PER_CLUSTER + 1 ? VISIBLE_PER_CLUSTER : skills.length
        const label = c.label[lang]
        const rest = skills.slice(cut)
        return (
          <div key={c.id} className="stack__group">
            <h3>{label}</h3>
            <ul>
              {skills.slice(0, cut).map((n) => chipFor(n, ctx))}
              {rest.length > 0 && (
                <MoreChips label={t.more(rest.length, label)} listLabel={t.moreList(label)} hidden={rest} ctx={ctx} />
              )}
            </ul>
          </div>
        )
      })}
      <div className="stack__group">
        <h3>{t.usedAt}</h3>
        <ul>
          {places.map((n) => chipFor(n, ctx))}
        </ul>
      </div>
    </div>
  )
}
