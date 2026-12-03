import { Link, useLocation } from 'react-router-dom'
import { useLevels, LEVEL_COUNT } from '../stores/useLevels'

/** Jump straight to the contact links, which lives on the landing's final
 *  (contact) level. The Link navigates home (no-op if already there) and this
 *  snaps the level store to that level so the contact overlay shows. */
const goToHire = () =>
  useLevels.setState({
    index: LEVEL_COUNT - 1,
    phase: 'live',
    direction: null,
    locked: false,
    swapped: false,
  })

export default function Nav() {
  const onDetail = useLocation().pathname !== '/'
  return (
    <header className="nav">
      <Link to="/" onClick={() => useLevels.setState({ index: 0, phase: 'live', direction: null, locked: false, swapped: false })} className="nav__brand" aria-label="Layer Dynamics — home">
        <img src="/layerdynamics-logo.svg" alt="" className="nav__logo" />
        <span className="nav__name">
          Layer<span className="nav__name-dim">Dynamics</span>
        </span>
      </Link>
      <nav className="nav__links">
        {onDetail && (
          <Link to="/" className="nav__link">
            ← All work
          </Link>
        )}
        <Link to="/" className="nav__link" onClick={goToHire}>
          Contact
        </Link>
        <a
          className="nav__link"
          href="https://github.com/LayerDynamics"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </nav>
    </header>
  )
}
