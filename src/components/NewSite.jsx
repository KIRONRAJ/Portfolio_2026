import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './NewSite.css'

const URL_NEW = '/new/'
const FILES = ['', 'style.css', 'gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js', 'icons.js', 'scenes.js', 'main.js', 'person.js', 'road.js', 'motion.js', 'kiron-heads.webp', 'jobfinder-laptop.webp', 'jobfinder-phone.webp']
const KEY = 'new-site-card'

// Invite card, then the curtain that carries the visitor to /new/.
// It borrows the first frame of the new page's own loading screen, so the page change is hidden behind it.
export default function NewSite() {
  const curtain = useRef(null)
  const page = () => [...document.getElementById('root').children].filter((n) => n !== curtain.current)
  const [small, setSmall] = useState(() => {
    try { return localStorage.getItem(KEY) === 'closed' } catch { return false }
  })

  // Back button: browsers can restore this page exactly as it was left, curtain down.
  useEffect(() => {
    const reset = (e) => e.persisted && gsap.set([...page(), curtain.current], { clearProps: 'opacity,transform,visibility' })
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  const close = () => {
    setSmall(true)
    try { localStorage.setItem(KEY, 'closed') } catch { /* storage blocked */ }
  }

  const visit = async (e) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return // plain link
    e.preventDefault()
    const [html, ...rest] = FILES.map((f) => fetch(URL_NEW + f).then((r) => (f ? r.blob() : r.text())).catch(() => ''))
    const files = Promise.all([html, ...rest])
    const veil = new DOMParser().parseFromString(await Promise.race([html, new Promise((r) => setTimeout(r, 1500, ''))]), 'text/html').querySelector('#veil svg')
    curtain.current.replaceChildren(...(veil ? [veil] : []))
    const drop = gsap.timeline()
      .to(page(), { opacity: 0, duration: 0.7, ease: 'power1.in' })
      .to('#app', { scale: 0.96, duration: 0.7, ease: 'power1.in' }, 0)
      .set(curtain.current, { visibility: 'visible' }, 0.5)
      .fromTo(curtain.current, { yPercent: -100 }, { yPercent: 0, duration: 0.8, ease: 'power3.inOut' }, 0.5)
    await Promise.all([
      new Promise((r) => drop.eventCallback('onComplete', r)),
      Promise.race([files, new Promise((r) => setTimeout(r, 5000))]),
    ])
    window.location.href = URL_NEW
  }

  return (
    <>
      <aside className={`ns-card ${small ? 'is-small' : ''}`} aria-label="New version of this site">
        {!small && <p><b>I have built a new version of this site.</b> <span>Unlock a car, see it get stolen, then stop the thief.</span></p>}
        <div>
          <a href={URL_NEW} onClick={visit}>Visit the new site</a>
          {!small && <button onClick={close}>Stay here</button>}
        </div>
      </aside>
      <div className="ns-curtain" ref={curtain} aria-hidden="true" />
    </>
  )
}
