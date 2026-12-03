import { useLevels, LEVEL_COUNT } from '../../stores/useLevels'
import { owner, social } from '../../data/social'
import './HireMeOverlay.css'

/** Contact links on the final level, over the persistent 3D backdrop. */
export default function HireMeOverlay() {
  const onContactLevel = useLevels((s) => s.index === LEVEL_COUNT - 1)
  if (!onContactLevel) return null

  return (
    <div className="hire-overlay" data-level-overlay>
      <section className="hire-overlay__inner" aria-labelledby="contact-title">
        <p className="hire-overlay__eyebrow">{owner.brand}</p>
        <h1 id="contact-title" className="hire-overlay__title">Contact</h1>
        <p className="hire-overlay__intro">{owner.intro}</p>
        <ul className="hire-overlay__social">
          {social.map((link) => (
            <li key={link.id}>
              <a
                className="hire-overlay__link"
                href={link.href}
                target={link.id === 'email' ? '_self' : '_blank'}
                rel="noopener noreferrer"
              >
                {link.label} — {link.value}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
