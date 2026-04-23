import { useRef } from "react";
import { useAnimations } from "@/animations/homePage";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";


export default function HomePage() {
  const container = useRef<HTMLElement>(null);
  useAnimations(container);

  return (
    <main id="main-content" ref={container}>

      {/* Example */}
      <Section tone="inverse" height="screen" width="constrained">
        <div className="flex h-full min-h-svh flex-col justify-center gap-16">
          <div className="max-w-4xl space-y-6">
            <Text
              variant="display-x-large"
              className="text-inverse"
              data-hero
            >
              Design 
            </Text>
            <Text variant="body-x-large" className="text-inverse opacity-60 max-w-xl" data-hero>
              We build digital products where form and function are inseparable — from first pixel to final interaction.
            </Text>
            <div className="flex items-center gap-4 pt-2" data-hero>
              <Button size="lg">Start a project</Button>
              <Button variant="ghost" size="lg" className="text-inverse opacity-70 hover:opacity-100 hover:bg-surface-active">
                See our work
              </Button>
            </div>
          </div>
        </div>
      </Section>


    </main>
  );
}
