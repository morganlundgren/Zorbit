import { Settings, Volume2, VolumeX } from "lucide-react"; // CircleQuestionMark behövs om "How to play"-knappen aktiveras igen
import RocketIcon from "@/components/RocketIcon";

// Toppmeny med ljud-, inställnings- och skeppsknapp. `active` är skärmen som visas just nu.
export default function NavBar({ active, onNavigate, muted, onToggleMute }) {
  return (
    <header className="relative z-10 flex w-full items-start justify-end px-6 pt-6 sm:px-[7%]">
      <div className="flex flex-col items-center gap-4 text-white/60">
        <button
          type="button"
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          onClick={onToggleMute}
          className="transition-colors hover:text-white"
        >
          {muted ? (
            <VolumeX className="size-9" />
          ) : (
            <Volume2 className="size-9" />
          )}
        </button>

        <button
          type="button"
          aria-label="Settings"
          aria-current={active === "settings" ? "page" : undefined}
          onClick={() => onNavigate?.("settings")}
          className={`transition-colors hover:text-white ${
            active === "settings" ? "text-white" : ""
          }`}
        >
          <Settings className="size-9" />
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
  );
}
