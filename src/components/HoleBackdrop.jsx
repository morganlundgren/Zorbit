import BlackHole from "@/components/BlackHole"
import Particles from "@/components/Particles"
import { useSettings } from "@/lib/settings-context"

// Bakgrunden på start- och inställningssidan: glöd, svart hål, partiklar och stjärnor.
// Förälderns <main> måste vara `relative isolate` (lagren ligger på negativa z-index).
export default function HoleBackdrop() {
  const { particleCount } = useSettings()

  return (
    <>
      {/* Glöd bakom det svarta hålet */}
      <div
        aria-hidden
        className="home-glow absolute inset-0 -z-30"
        style={{
          background:
            "radial-gradient(ellipse at 0% 50%, #c26a2e55, transparent 45%), radial-gradient(ellipse at 100% 50%, #c26a2e55, transparent 45%), #2a1f2b",
        }}
      />
      <BlackHole className="-z-20" />
      {particleCount > 0 && (
        <Particles count={particleCount} className="pointer-events-none absolute inset-0 -z-[15] h-full w-full" />
      )}
      <div aria-hidden className="stars absolute inset-0 -z-[25]" />
    </>
  )
}
