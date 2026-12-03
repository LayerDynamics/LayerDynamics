import { useLevels, LEVELS, LEVEL_COUNT } from '../stores/useLevels'

const LABELS: Record<string, string> = {
  hero: 'Layer Dynamics',
  languages: 'Languages',
  otherWork: 'Live Demos',
  hireMe: 'Contact',
}

/**
 * Minimal level progress indicator: the active level's name, a NN / NN counter,
 * and a dotted rail. Reads the live level index so it always agrees with the
 * scene (single source of truth: useLevels).
 */
export default function LevelIndicator() {
  const rawIndex = useLevels((s) => s.index)
  // Clamp into range so a stray out-of-bounds index never crashes the indicator.
  const index = Math.min(Math.max(rawIndex, 0), LEVEL_COUNT - 1)
  const id = LEVELS[index].id

  // Contact reserves bottom space for the same explicit navigation.

  return (
    <nav className="level-indicator" aria-label="Portfolio sections">
      <span className="level-indicator__name">{LABELS[id]}</span>
      <span className="level-indicator__count mono">
        {String(index + 1).padStart(2, '0')} / {String(LEVEL_COUNT).padStart(2, '0')}
      </span>
      <span className="level-indicator__rail">
        {LEVELS.map((l, i) => (
          <button key={l.id} className="level-indicator__dot" type="button"
            aria-label={`Go to ${LABELS[l.id]}`} aria-current={i === index ? 'step' : undefined}
            data-on={i === index || undefined}
            onClick={() => useLevels.setState({ index: i, phase: 'live', direction: null, locked: false, swapped: false })}>
            <span className="level-indicator__short">{['Intro', 'Stack', 'Live Demos', 'Contact'][i]}</span>
          </button>
        ))}
      </span>
    </nav>
  )
}
