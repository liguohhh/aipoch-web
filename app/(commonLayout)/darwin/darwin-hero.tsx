'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import styles from './darwin-hero.module.css'

function smooth(start: number, end: number, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function reveal(element: HTMLElement, opacity: number, y: number) {
  element.style.opacity = String(opacity)
  element.style.transform = `translateY(${y}px)`
}

export function DarwinHero() {
  const journey = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const fibers = useRef<HTMLImageElement>(null)
  const bust = useRef<HTMLImageElement>(null)
  const wordmark = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const building = useRef<HTMLDivElement>(null)
  const final = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = journey.current
    const frame = stage.current
    const plate = fibers.current
    const portrait = bust.current
    const title = wordmark.current
    const opening = intro.current
    const middle = building.current
    const closing = final.current
    if (!scene || !frame || !plate || !portrait || !title || !opening || !middle || !closing) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let progress = 0
    let target = 0
    let width = 0
    let height = 0
    let distance = 1
    let start = 0
    let pointerX = 0
    let pointerY = 0
    let animation = 0

    // The two source images have identical framing. Match the preview's crop as the
    // camera pulls back from the fibers to the portrait, without redrawing canvases.
    const paint = () => {
      animation = 0
      progress += (target - progress) * 0.16
      if (Math.abs(target - progress) < 0.0001 || reduced.matches) progress = target
      const p = progress
      frame.style.setProperty('--cue-offset', `${Math.max(0, start - window.scrollY)}px`)
      const leave = smooth(0.21, 0.43, p)
      plate.style.opacity = String(1 - leave)
      plate.style.transform = `translate(${pointerX * 7}px, ${pointerY * 4}px) scale(${reduced.matches ? 1 : 1.025 + p * 0.25})`

      const mobile = width <= 700
      const pull = reduced.matches ? 1 : smooth(0.34, 0.88, p)
      const zoom = 1.03 + (mobile ? 0.62 : 1.32) * (1 - pull)
      const w = Math.max(width, (height * 1672) / 941) * zoom
      const h = (w * 941) / 1672
      const x =
        (width * 0.68 - w * 0.635) * (1 - pull) +
        (mobile ? width * 0.6 - w * 0.69 : (width - w) / 2) * pull
      const y =
        (height * 0.46 - h * 0.4) * (1 - pull) +
        (mobile ? height * 0.04 : (height - h) / 2 + height * 0.035) * pull
      portrait.style.opacity = String(smooth(0.245, 0.58, p))
      portrait.style.transform = `translate3d(${x + pointerX * width * 0.011}px,${y + pointerY * height * 0.008}px,0) scale(${w / 1672})`

      const appear = smooth(0.31, 0.4, p)
      const finish = smooth(0.81, 0.94, p)
      const word = smooth(0.58, 0.83, p)
      const move = reduced.matches ? 0 : 1
      reveal(opening, 1 - smooth(0.13, 0.25, p), -smooth(0.03, 0.25, p) * 35 * move)
      reveal(middle, appear * (1 - smooth(0.61, 0.72, p)), (1 - appear) * 25 * move)
      reveal(closing, finish, (1 - finish) * 30 * move)
      reveal(title, word, -(1 - word) * height * 0.12 * move)
      if (progress !== target) animation = requestAnimationFrame(paint)
    }
    const schedule = () => {
      if (!animation) animation = requestAnimationFrame(paint)
    }
    const onScroll = () => {
      const next = Math.max(0, Math.min(1, window.scrollY / distance))
      if (next === target) return
      target = next
      schedule()
    }
    const measure = () => {
      start = scene.getBoundingClientRect().top + window.scrollY
      width = frame.clientWidth
      height = frame.clientHeight
      distance = Math.max(1, scene.offsetHeight - height)
      pointerX = 0
      pointerY = 0
      onScroll()
      schedule()
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reduced.matches) return
      pointerX = (2 * event.clientX) / width - 1
      pointerY = (2 * event.clientY) / height - 1
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(scene)
    observer.observe(frame)
    measure()
    progress = target
    window.addEventListener('scroll', onScroll, { passive: true })
    reduced.addEventListener('change', measure)
    frame.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(animation)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      reduced.removeEventListener('change', measure)
      frame.removeEventListener('pointermove', onMove)
    }
  }, [])

  const advance = () => {
    if (!journey.current || !stage.current) return
    const distance = journey.current.offsetHeight - stage.current.offsetHeight
    const ratio = window.scrollY / distance
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (ratio < 0.9) {
      window.scrollTo({
        top: distance * (ratio < 0.4 ? 0.5 : 1),
        behavior: reduce ? 'instant' : 'smooth'
      })
    } else {
      document
        .getElementById('about-darwin')
        ?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' })
    }
  }

  return (
    <div ref={journey} className={styles.journey} id="journey">
      <div ref={stage} className={styles.stage}>
        <Image
          ref={fibers}
          className={styles.fibers}
          src="/darwin/fibers.png"
          alt=""
          width={3344}
          height={1882}
          unoptimized
          preload
        />
        <div className={styles.wordmark} ref={wordmark} aria-hidden="true">
          DARWIN
        </div>
        <Image
          ref={bust}
          className={styles.bust}
          src="/darwin/bust.png"
          alt=""
          width={1672}
          height={941}
          unoptimized
          loading="eager"
        />
        <div className={styles.opening} ref={intro}>
          <p className={styles.eyebrow}>The first connection</p>
          <h1>
            <span>Intelligence</span> <em>takes shape.</em>
          </h1>
          <p className={styles.subtitle}>One strand. An unfolding possibility.</p>
        </div>
        <div className={styles.building} ref={building}>
          <p className={styles.eyebrow}>The making</p>
          <h2>
            From connection <em>to understanding.</em>
          </h2>
        </div>
        <div className={styles.final} ref={final}>
          <Image src="/darwin/wordmark.svg" alt="" width={132} height={33} />
          <h2>
            Darwin <span>27B</span>
          </h2>
          <p>An AI model for scientific discovery.</p>
        </div>
        <button className={styles.cue} type="button" onClick={advance}>
          Scroll to explore <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  )
}
