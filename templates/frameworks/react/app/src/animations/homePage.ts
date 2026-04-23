import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";
import {
  prefersReducedMotion,
  fadeInUp,
  createScrollReveal,
  staggerFadeIn,
} from "@/animations/animations";

export function useAnimations(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const container = scope.current;

      if (!container) return;

      if (prefersReducedMotion()) {
        gsap.set(container.querySelectorAll("[data-*]"), {
          clearProps: "all",
        });
        return;
      }
      
      //Examples:
      fadeInUp(container.querySelectorAll("[data-hero]"));
      createScrollReveal(container, "[data-animate]");
      staggerFadeIn(container.querySelectorAll("[data-stagger]"));
    },
    { scope }
  );
}
