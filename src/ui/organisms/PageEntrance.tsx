import { stagger } from 'motion'
import { useAnimate } from 'motion/react-mini'
import { useLayoutEffect, useRef, type PropsWithChildren } from 'react'

export function PageEntrance({ children }: PropsWithChildren) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const finishAnimation = useRef<() => void>()

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return

    // Derive the stagger from reading order so it follows the keyboard order too.
    const animation = animate(
      '[data-entrance], [data-entrance-list] > *',
      { opacity: [0.9, 1], transform: ['translateY(-10px)', 'none'] },
      { delay: stagger(0.04), duration: 0.34, ease: [0.22, 1, 0.36, 1] },
    )

    const finish = () => {
      finishAnimation.current = undefined
      animation.complete()
    }
    const handlePreference = ({ matches }: MediaQueryListEvent) => {
      if (matches) finishAnimation.current?.()
    }

    finishAnimation.current = finish
    preference.addEventListener('change', handlePreference)
    void animation.then(() => {
      if (finishAnimation.current === finish) finishAnimation.current = undefined
    })

    return () => {
      finishAnimation.current = undefined
      preference.removeEventListener('change', handlePreference)
      animation.cancel()
    }
  }, [animate])

  function finishEntrance() {
    finishAnimation.current?.()
  }

  return (
    <div ref={scope} onFocusCapture={finishEntrance} onClickCapture={finishEntrance}>
      {children}
    </div>
  )
}
