import { Volume2, VolumeX } from "lucide-react" // CircleQuestionMark behövs om "How to play"-knappen aktiveras igen
import RocketIcon from "@/components/RocketIcon"

const NAV_ITEMS = [
  { label: "Home", screen: "home" },
  { label: "Leaderboard" }, // ingen sida än
  { label: "Profile" }, // ingen sida än
  { label: "Settings", screen: "settings" },
]

// Toppmeny med sidlänkar samt ljud- och hjälpknapp. `active` är skärmen som visas just nu.
export default function NavBar({ active, onNavigate, muted, onToggleMute }) {
  return (
    <header className="relative z-10 flex w-full items-start justify-between px-6 pt-6 sm:px-[7%]">
      <nav aria-label="Main" className="flex flex-wrap gap-x-8 gap-y-2 sm:gap-x-24">
        {NAV_ITEMS.map(({ label, screen }) => (
          <a
            key={label}
            href="#"
            aria-current={screen && screen === active ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault()
              if (screen) onNavigate?.(screen)
            }}
            className={`text-lg transition-colors hover:text-white sm:text-2xl ${screen && screen === active ? "text-white" : "text-indigo-200"
              }`}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="flex flex-col items-center gap-4 text-white/60">
        <button
          type="button"
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          onClick={onToggleMute}
          className="transition-colors hover:text-white"
        >
          {muted ? <VolumeX className="size-9" /> : <Volume2 className="size-9" />}
        </button>

        {/*
        <button type="button" aria-label="How to play" className="transition-colors hover:text-white">
          <CircleQuestionMark className="size-9" />
        </button>
        */}

        <button
          type="button"
          aria-label="Choose your ship"
          aria-current={active === "ships" ? "page" : undefined}
          onClick={() => onNavigate?.("ships")}
          // Genomskinligheten ligger på hela knappen (inte på färgen) så att överlappande streck i ikonen inte syns som ljusare fläckar
          className={`text-white transition-opacity hover:opacity-100 ${active === "ships" ? "opacity-100" : "opacity-60"}`}
        >
          <RocketIcon />
        </button>

      </div>
    </header>
  )
}
