'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type EditableRevealProps = {
  as?: keyof React.JSX.IntrinsicElements
  index?: number
  step?: number
  delay?: number
  className?: string
  style?: CSSProperties
  once?: boolean
  children: ReactNode
}

let activated = false
function activateReveal() {
  if (activated || typeof document === 'undefined') return
  document.documentElement.classList.add('editable-reveal-active')
  activated = true
}

export function EditableReveal({
  as: Tag = 'div',
  index = 0,
  step = 80,
  delay,
  className,
  style,
  once = true,
  children,
}: EditableRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    activateReveal()
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) io.unobserve(entry.target)
          } else if (!once) {
            setVisible(false)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )
    io.observe(node)
    return () => io.disconnect()
  }, [once])

  const transitionDelay = `${delay ?? index * step}ms`
  const composed: CSSProperties = { transitionDelay, ...style }
  const cls = ['editable-reveal', visible ? 'is-visible' : '', className]
    .filter(Boolean)
    .join(' ')

  const TagAny = Tag as React.ElementType
  return (
    <TagAny
      ref={ref as React.MutableRefObject<HTMLElement | null>}
      className={cls}
      style={composed}
    >
      {children}
    </TagAny>
  )
}
