import { LazyMotion, MotionConfig } from 'motion/react'

const loadFeatures = () => import('./features').then((mod) => mod.default)

// LazyMotion + `m` components keep Motion's footprint small; MotionConfig
// turns transform animations off for people who ask for reduced motion.
export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
