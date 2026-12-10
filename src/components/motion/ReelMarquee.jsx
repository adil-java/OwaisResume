import { useRef } from 'react'
import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'

const wrap = (min, max, v) => {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

// A full-bleed credit band that drifts on its own and speeds up, leans and
// flips direction with the speed and direction of the scroll.
export default function ReelMarquee({ items, speed = 2.2 }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduce = useReducedMotion()

  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const boost = useTransform(velocity, [0, 1000], [0, 4], { clamp: false })
  const skewX = useTransform(velocity, [-2500, 0, 2500], [-10, 0, 10])
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`)
  const direction = useRef(-1)

  useAnimationFrame((_, delta) => {
    if (!inView || reduce) return
    const b = boost.get()
    if (b < 0) direction.current = 1
    else if (b > 0) direction.current = -1
    const move = direction.current * speed * (delta / 1000) * (1 + Math.abs(b))
    baseX.set(baseX.get() + move)
  })

  // Four copies: the track loops after moving one copy (25%) sideways.
  const copy = (k) => (
    <span className="reel-copy" key={k} aria-hidden={k > 0 || undefined}>
      {items.map((item, j) => (
        <span className={`reel-item ${j % 2 ? 'is-outline' : ''}`} key={item}>
          {item}
          <span className="reel-sep" aria-hidden="true">/</span>
        </span>
      ))}
    </span>
  )

  return (
    <div className="reel" ref={ref}>
      <m.div className="reel-track display" style={{ x, skewX }}>
        {[0, 1, 2, 3].map(copy)}
      </m.div>
    </div>
  )
}
