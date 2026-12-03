import { useLevels, LEVELS } from '../stores/useLevels'
import { owner } from '../data/social'

/** Phone context stays readable without replacing the animated scene. */
export default function LandingIntro() {
  const index = useLevels((s) => s.index)
  const id = LEVELS[index]?.id
  if (id === 'hireMe') return null
  return (
    <section className="landing-intro" aria-label="About this section">
      {id === 'hero' ? <>
        <p className="landing-intro__eyebrow">Layer Dynamics</p>
        <h1>{owner.name}</h1>
        <p>Software, systems, and ideas built to run.</p>
      </> : id === 'languages' ? <>
        <h1>Explore the stack.</h1>
        <p>Tap a 3D logo to see the projects behind it.</p>
      </> : <>
        <h1>Live experiments.</h1>
        <p>Open an app. Try it for yourself.</p>
      </>}
    </section>
  )
}
