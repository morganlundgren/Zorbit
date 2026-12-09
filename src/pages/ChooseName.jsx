import { useState } from "react";
import HazardButton from "@/components/HazardButton";
import Starfield from "@/components/Starfield";
import { saveDisplayName } from "@/lib/api";

const MIN_LENGTH = 2;
const MAX_LENGTH = 20;

// Visas första gången en spelare öppnar appen: hen måste välja ett visningsnamn innan spelet.
// onDone anropas när namnet är sparat, så att App kan visa startsidan.
export default function ChooseName({ onDone }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const trimmed = name.trim();
  const valid = trimmed.length >= MIN_LENGTH && trimmed.length <= MAX_LENGTH;

  async function handleSubmit(e) {
    e.preventDefault(); // hindrar att sidan laddas om
    if (!valid || saving) return;
    setSaving(true);
    setError("");
    try {
      await saveDisplayName(trimmed);
      onDone();
    } catch (err) {
      console.error("Kunde inte spara namnet:", err);
      setError("Could not save your name. Please try again.");
      setSaving(false);
    }
  }

  return (
    <main className="game-bg relative isolate flex min-h-screen items-center justify-center overflow-hidden px-6 font-grotesk text-white">
      <Starfield className="absolute inset-0 -z-20" />

      <form
        onSubmit={handleSubmit}
        className="panel flex w-full max-w-xl flex-col gap-6 p-8 sm:p-10"
      >
        <p className="panel__label">Pilot ID</p>
        <h1 className="font-orbitron text-2xl font-bold text-[#ffd58a] sm:text-4xl">
          Choose your name
        </h1>
        <p className="text-lg text-indigo-50">
          This is how you will appear on the leaderboard.
        </p>

        <label className="flex flex-col gap-2">
          <span className="text-indigo-200">
            Display name ({MIN_LENGTH}–{MAX_LENGTH} characters)
          </span>
          {/* Wrappern bär panelstilen, eftersom <input> inte kan ha pseudoelement */}
          <span className="panel panel--input flex">
            <input
              autoFocus
              autoComplete="off"
              maxLength={MAX_LENGTH}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent px-6 py-4 font-orbitron text-2xl text-[#ffd58a] outline-none"
            />
          </span>
        </label>

        {error && (
          <p role="alert" className="text-[#ff8a7a]">
            {error}
          </p>
        )}

        <HazardButton
          type="submit"
          disabled={!valid || saving}
          className="self-center"
        >
          Continue
        </HazardButton>
      </form>
    </main>
  );
}
