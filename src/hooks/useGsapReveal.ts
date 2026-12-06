import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let pluginRegistered = false

function ensurePluginRegistered() {
  if (pluginRegistered || typeof window === 'undefined') return
  gsap.registerPlugin(ScrollTrigger)
  pluginRegistered = true
}

type RevealItemMode = 'fade' | 'default'

function getRevealMode(el: HTMLElement): RevealItemMode {
  return el.dataset.revealItem === 'fade' ? 'fade' : 'default'
}

function splitItems(items: HTMLElement[]) {
  const defaultItems = items.filter((el) => getRevealMode(el) !== 'fade')
  const fadeItems = items.filter((el) => getRevealMode(el) === 'fade')
  return { defaultItems, fadeItems }
}

function readNumber(el: HTMLElement, key: string, fallback: number) {
  const raw = el.dataset[key]
  if (!raw) return fallback
  const n = Number(raw)
  return Number.isFinite(n) ? n : fallback
}

function animateItems(
  items: HTMLElement[],
  options: {
    trigger?: HTMLElement
    start?: string
    delay?: number
    stagger?: number
    y?: number
    duration?: number
    once?: boolean
  } = {},
) {
  if (items.length === 0) return

  const {
    trigger,
    start = 'top 85%',
    delay = 0,
    stagger = 0.05,
    y = 12,
    duration = 0.5,
    once = true,
  } = options

  const { defaultItems, fadeItems } = splitItems(items)
  const total = defaultItems.length + fadeItems.length
  const resolvedStagger = total > 8 ? Math.min(stagger, 0.03) : stagger

  // Set initial hidden state synchronously before creating tweens to avoid flash.
  if (defaultItems.length > 0) gsap.set(defaultItems, { autoAlpha: 0, y })
  if (fadeItems.length > 0) gsap.set(fadeItems, { autoAlpha: 0 })

  const tl = gsap.timeline({
    defaults: { ease: 'power2.out' },
    delay,
    scrollTrigger: trigger
      ? {
          trigger,
          start,
          once,
        }
      : undefined,
  })

  if (defaultItems.length > 0) {
    tl.to(
      defaultItems,
      {
        autoAlpha: 1,
        y: 0,
        duration,
        stagger: resolvedStagger,
        clearProps: 'opacity,visibility,transform',
      },
      0,
    )
  }

  if (fadeItems.length > 0) {
    tl.to(
      fadeItems,
      {
        autoAlpha: 1,
        duration: Math.max(0.35, duration - 0.1),
        stagger: Math.min(resolvedStagger, 0.04),
        clearProps: 'opacity,visibility',
      },
      0,
    )
  }

  return tl
}

/**
 * GSAP reveal system.
 * - Gates all entrance motion behind `ready` (initial loading overlay).
 * - Respects prefers-reduced-motion (no motion, content stays visible).
 * - Uses ScrollTrigger for section entrances and staggered child items.
 * - Uses gsap.context() for scoped cleanup on route changes/unmount.
 */
export function useGsapReveal(ready = true) {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    if (!ready) return

    ensurePluginRegistered()

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // Hero: plays immediately when ready.
      const heroes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-reveal="hero"]'),
      )
      for (const hero of heroes) {
        const items = Array.from(
          hero.querySelectorAll<HTMLElement>('[data-reveal-item]'),
        )
        animateItems(items, { stagger: 0.06, y: 14, duration: 0.55 })
      }

      // Page headers: play immediately (above fold).
      const pageHeaders = Array.from(
        document.querySelectorAll<HTMLElement>('[data-reveal="page-header"]'),
      )
      for (const header of pageHeaders) {
        const items = Array.from(
          header.querySelectorAll<HTMLElement>('[data-reveal-item]'),
        )
        animateItems(items, { stagger: 0.06, y: 12, duration: 0.5 })
      }

      // Sections: reveal on scroll.
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-reveal="section"]'),
      )

      for (const section of sections) {
        const intro = Array.from(
          section.querySelectorAll<HTMLElement>('[data-reveal-intro]'),
        )
        const items = Array.from(
          section.querySelectorAll<HTMLElement>('[data-reveal-item]'),
        )
        const sectionY = readNumber(section, 'revealY', 20)
        const sectionStagger = readNumber(section, 'revealStagger', 0.07)

        // If no explicit items, animate the section itself as a single block.
        if (intro.length === 0 && items.length === 0) {
          gsap.set(section, { autoAlpha: 0, y: Math.min(sectionY, 14) })
          gsap.to(section, {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              once: true,
            },
          })
          continue
        }

        if (intro.length > 0) gsap.set(intro, { autoAlpha: 0, y: 12 })
        const { defaultItems, fadeItems } = splitItems(items)
        const total = defaultItems.length + fadeItems.length
        const itemStagger = total > 8 ? Math.min(sectionStagger, 0.025) : Math.min(sectionStagger, 0.05)
        const fadeStagger = total > 8 ? 0.02 : 0.035
        if (defaultItems.length > 0) gsap.set(defaultItems, { autoAlpha: 0, y: 10 })
        if (fadeItems.length > 0) gsap.set(fadeItems, { autoAlpha: 0 })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            once: true,
          },
        })

        if (intro.length > 0) {
          tl.to(
            intro,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.05,
              clearProps: 'opacity,visibility,transform',
            },
            0,
          )
        }

        if (defaultItems.length > 0) {
          tl.to(
            defaultItems,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.42,
              stagger: itemStagger,
              clearProps: 'opacity,visibility,transform',
            },
            intro.length > 0 ? 0.08 : 0,
          )
        }

        if (fadeItems.length > 0) {
          tl.to(
            fadeItems,
            {
              autoAlpha: 1,
              duration: 0.38,
              stagger: fadeStagger,
              clearProps: 'opacity,visibility',
            },
            intro.length > 0 ? 0.12 : 0,
          )
        }
      }
    })

    return () => {
      ctx.revert()
    }
  }, [pathname, ready])
}
