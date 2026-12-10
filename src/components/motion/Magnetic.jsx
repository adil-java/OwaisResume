import { useRef } from 'react'
import { m, useMotionValue, useSpring } from 'motion/react'
import { finePointer } from './finePointer'

// Pulls its child a little toward the pointer, then springs back.
export default function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 18, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 18, mass: 0.4 })

  if (!finePointer) return children

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <m.span ref={ref} className="magnetic" style={{ x, y }} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </m.span>
  )
}
