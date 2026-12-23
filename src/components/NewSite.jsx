import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './NewSite.css'

const URL_NEW = '/new/'
const FILES = ['', 'style.css', 'gsap.min.js', 'ScrollTrigger.min.js', 'main.js', 'road.js', 'motion.js', 'kiron.jpg', 'jobfinder-laptop.webp', 'jobfinder-phone.webp']
const KEY = 'new-site-card'

// Invite card, then the curtain that carries the visitor to /new/.
// The new page opens with the same picture already up, so the page change is hidden behind it.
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
    const sun = curtain.current.querySelector('g')
    let n = 0
    const rise = () => gsap.to(sun, { y: 110 * (1 - ++n / FILES.length), duration: 0.5, ease: 'power2.out' })
    const files = Promise.all(FILES.map((f) => fetch(URL_NEW + f).then((r) => r.blob()).catch(() => {}).then(rise)))
    gsap.set(sun, { y: 110 })
    const drop = gsap.timeline()
      .to(page(), { opacity: 0, duration: 0.7, ease: 'power1.in' })
      .to('#app', { scale: 0.96, duration: 0.7, ease: 'power1.in' }, 0)
      .set(curtain.current, { visibility: 'visible' }, 0.5)
      .fromTo(curtain.current, { yPercent: -100 }, { yPercent: 0, duration: 0.8, ease: 'power3.inOut' }, 0.5)
    await Promise.all([
      new Promise((r) => drop.eventCallback('onComplete', r)),
      Promise.race([files, new Promise((r) => setTimeout(r, 5000))]),
    ])
    await new Promise((r) => setTimeout(r, 550)) // let the sun finish rising
    try { sessionStorage.setItem('curtain', '1') } catch { /* it just replays the sunrise */ }
    window.location.href = URL_NEW
  }

  return (
    <>
      <aside className={`ns-card ${small ? 'is-small' : ''}`} aria-label="New version of this site">
        {!small && <p><b>I have built a new version of this site.</b> <span>Park a car, get it stolen, then stop the thief.</span></p>}
        <div>
          <a href={URL_NEW} onClick={visit}>Visit the new site</a>
          {!small && <button onClick={close}>Stay here</button>}
        </div>
      </aside>
      <div className="ns-curtain" ref={curtain} aria-hidden="true">
        <svg viewBox="0 0 400 220">
          <g><circle cx="200" cy="120" r="92" fill="#11747e" /><circle cx="200" cy="120" r="66" fill="#1b848b" /><circle cx="200" cy="120" r="40" fill="#ffd977" /></g>
          <path fill="#2f7d55" d="M0 176c60-34 110-44 170-26 60 16 110-30 170-14 30 8 46 20 60 30v60H0z" />
          <path fill="#062f36" d="M0 204c80-20 150-6 220-10 70-4 120-16 180-6v40H0z" />
        </svg>
        <p>Kironraj Odatt</p>
      </div>
    </>
  )
}
