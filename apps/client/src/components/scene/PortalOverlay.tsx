import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { negotiate, resolveUrl, getPortalData } from '@layerdynamics/portal'
import { usePortalOverlay } from '../../stores/usePortalOverlay'
import './PortalOverlay.css'

type Phase = 'loading' | 'ready' | 'error'

/**
 * The DOM overlay that shows a registered site live within the portfolio. It is a
 * Canvas sibling (mounted in Landing, like HireMeOverlay): the in-scene
 * PortalShowcase captures the click and sets usePortalOverlay; this negotiates the
 * site URL through the portal provider and renders it large in an interactive
 * iframe over a dimmed backdrop. Esc / backdrop / close button dismiss it.
 *
 * Marked [data-level-overlay] so LevelInput lets the user interact with the site
 * instead of driving level navigation while the overlay is open.
 */
export default function PortalOverlay() {
  const openApp = usePortalOverlay((s) => s.openApp)
  const providerOrigin = usePortalOverlay((s) => s.providerOrigin)
  const close = usePortalOverlay((s) => s.close)
  const negotiateId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)

  // One async result keyed by the app it was negotiated for. phase/url/sandbox are
  // DERIVED (loading until the result matches the currently-open app), so the
  // effect only calls setState inside its async callbacks — never synchronously.
  const [result, setResult] = useState<{
    app: string
    ok: boolean
    url?: string
    sandbox?: string
  } | null>(null)

  // Negotiate the site URL whenever a new app is opened.
  useEffect(() => {
    if (!openApp || !providerOrigin) return
    let cancelled = false
    negotiate(providerOrigin, negotiateId, openApp)
      .then((t) => {
        if (cancelled) return
        const resolved = t ? resolveUrl(providerOrigin, t) : undefined
        setResult({
          app: openApp,
          ok: !!resolved,
          url: resolved,
          sandbox: (t?.sandbox ?? []).join(' '),
        })
      })
      .catch(() => {
        if (!cancelled) setResult({ app: openApp, ok: false })
      })
    return () => {
      cancelled = true
    }
  }, [openApp, providerOrigin, negotiateId])

  // Derived view state — no setState during render or synchronously in an effect.
  const current = result && result.app === openApp ? result : null
  const phase: Phase = current ? (current.ok ? 'ready' : 'error') : 'loading'
  const url = current?.url ?? null
  const sandbox = current?.sandbox ?? ''

  // Esc closes; lock body scroll while open.
  useEffect(() => {
    if (!openApp) return
    const previousFocus = document.activeElement as HTMLElement | null
    // The portal is a body sibling of the app. Preserve each sibling's prior
    // inert state so pointer and sequential focus cannot escape into the scene.
    const background = [...document.body.children]
      .filter((element): element is HTMLElement => element instanceof HTMLElement && !element.contains(panelRef.current))
      .map((element) => ({ element, inert: element.inert }))
    background.forEach(({ element }) => { element.inert = true })
    closeRef.current?.focus()
    const containFocus = (event: FocusEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) closeRef.current?.focus()
    }
    document.addEventListener('focusin', containFocus)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab') return
      const controls = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([data-focus-guard]), iframe')
      const first = controls?.[0]
      const last = controls?.[controls.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('focusin', containFocus)
      background.forEach(({ element, inert }) => { element.inert = inert })
      previousFocus?.focus()
    }
  }, [openApp, close])

  if (!openApp) return null
  const data = getPortalData(openApp)
  const label = data?.label ?? openApp
  const repoUrl = data?.repoUrl
  const siteUrl = data?.siteUrl

  // Portal to <body> so the modal escapes the `.landing` stacking context
  // (position:fixed there) and renders above the Nav and every scene layer.
  return createPortal(
    <div className="portal-overlay" data-level-overlay onPointerDown={close}>
      <div
        className="portal-overlay__panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {/* A cross-origin guest owns its key events. Native focus sentinels
            catch the browser's tab exit without intercepting guest keystrokes. */}
        <button type="button" className="portal-overlay__focus-guard" data-focus-guard
          aria-label="Return to last demo control"
          onFocus={() => (frameRef.current ?? closeRef.current)?.focus()} />
        <header className="portal-overlay__bar">
          <span className="portal-overlay__title">{label}</span>
          <div className="portal-overlay__actions">
            {siteUrl && (
              <a
                className="portal-overlay__site"
                href={siteUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open site ↗
              </a>
            )}
            {repoUrl && (
              <a
                className="portal-overlay__repo"
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
              >
                View repo ↗
              </a>
            )}
            <button ref={closeRef} className="portal-overlay__close" onClick={close} aria-label="Close">
              ×
            </button>
          </div>
        </header>

        <div className="portal-overlay__body">
          {phase === 'ready' && url && (
            <iframe
              className="portal-overlay__frame"
              ref={frameRef}
              src={url}
              sandbox={sandbox}
              title={label}
              // cross-origin-isolated lets a guest that uses SharedArrayBuffer
              // (e.g. WASM_OS) inherit isolation — only effective when the host
              // page itself is cross-origin isolated (COOP/COEP on the serve).
              allow="fullscreen; clipboard-read; clipboard-write; cross-origin-isolated"
            />
          )}
          {phase === 'loading' && <p className="portal-overlay__msg">Opening {label}…</p>}
          {phase === 'error' && (
            <p className="portal-overlay__msg">
              Couldn’t open {label}. The provider may be unreachable.
            </p>
          )}
        </div>
        <button type="button" className="portal-overlay__focus-guard" data-focus-guard
          aria-label="Return to demo controls"
          onFocus={() => (panelRef.current?.querySelector<HTMLElement>('a[href], button:not([data-focus-guard])') ?? closeRef.current)?.focus()} />
      </div>
    </div>,
    document.body,
  )
}
