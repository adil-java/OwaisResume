import { Fragment, useRef } from 'react'
import { m, useInView } from 'motion/react'

// Headline whose words rise out of their own clip, like a title card,
// the first time it comes into view.
export default function RevealTitle({ as = 'h2', className = '', lines, children }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const Tag = as
  const rows = lines || [children]
  let i = 0

  return (
    <Tag ref={ref} className={`reveal-title ${className}`}>
      {rows.map((line, r) => (
        <span className="rt-line" key={r}>
          {line.split(' ').map((word, w, all) => {
            const delay = i++ * 0.06
            return (
              <Fragment key={w}>
                <span className="rt-word">
                  <m.span
                    initial={{ y: '110%' }}
                    animate={inView ? { y: '0%' } : undefined}
                    transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay }}
                  >
                    {word}
                  </m.span>
                </span>
                {w < all.length - 1 ? ' ' : null}
              </Fragment>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}
