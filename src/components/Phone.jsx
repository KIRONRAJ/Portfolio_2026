import { useState } from 'react'
import { profile } from '../data/content'

// The number stays out of the page until someone asks for it, so number collectors do not pick it up.
export default function Phone({ className }) {
  const [shown, setShown] = useState(false)
  return shown
    ? <a className={className} href={`tel:${profile.phone.replace(/\s+/g, '')}`} ref={(n) => n?.focus()}>{profile.phone}</a>
    : <button type="button" className={`${className} phone-show`} onClick={() => setShown(true)}>Show phone number</button>
}
