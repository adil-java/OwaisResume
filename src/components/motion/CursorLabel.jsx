import { useEffect, useState } from 'react'
import { AnimatePresence, m, useMotionValue, useSpring } from 'motion/react'
import { finePointer } from './finePointer'

// A disc that trails the pointer and says what a click will do ("Play",
// "View") over anything marked with data-cursor. Mouse/trackpad only; the
// normal cursor stays visible.
export default function CursorLabel() {
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 550, damping: 40, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 550, damping: 40, mass: 0.5 })
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (!finePointer) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null
      setLabel(target ? target.getAttribute('data-cursor') : '')
    }
    const leave = () => setLabel('')
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  if (!finePointer) return null

  return (
    <m.div className="cursor-label" style={{ x: sx, y: sy }} aria-hidden="true">
      <AnimatePresence>
        {label && (
          <m.span
            key="disc"
            className="cursor-disc"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={label}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {label}
              </m.span>
            </AnimatePresence>
          </m.span>
        )}
      </AnimatePresence>
    </m.div>
  )
}
