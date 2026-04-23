import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !("matchMedia" in window)) return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}


export function fadeInUp(target: gsap.TweenTarget, vars: gsap.TweenVars = {}) {
  return gsap.fromTo(
    target,
    { autoAlpha: 0, y: 24 },
    { autoAlpha: 1, y: 0, duration: 0.75, ease: "power3.out", ...vars }
  )
}

export function createScrollReveal(
  scope: ParentNode,
  selector: string,
  vars: gsap.TweenVars = {}
) {
  const elements = gsap.utils.toArray<HTMLElement>(selector, scope)
  if (!elements.length) return []

  return elements.map((el) =>
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 28 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        ...vars,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      }
    )
  )
}

export function staggerFadeIn(
  targets: gsap.TweenTarget,
  vars: gsap.TweenVars = {}
) {
  const elements = gsap.utils.toArray(targets)
  if (!elements.length) return null

  return gsap.fromTo(
    elements,
    { autoAlpha: 0, y: 20 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
      ...vars,
    }
  )
}
