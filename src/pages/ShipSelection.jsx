
import { useState } from "react"
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import HazardButton from "@/components/HazardButton"
import { SHIPS, SHIP_STORAGE_KEY, loadSelectedShip } from "@/lib/ships"

export default function ShipSelection({ muted, onToggleMute, onNavigate }) {
  const [selectedShip, setSelectedShip] = useState(() => loadSelectedShip().id)

  function chooseShip(shipId) {
    setSelectedShip(shipId)
    try {
      localStorage.setItem(SHIP_STORAGE_KEY, shipId)
    } catch {
      // valet gäller ändå tills sidan laddas om
    }
  }

  return (
    <main className="home relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white">
      <HoleBackdrop />
      <NavBar
        active="ships"
        onNavigate={onNavigate}
        muted={muted}
        onToggleMute={onToggleMute}
      />

      <section className="relative z-10 mt-2 w-full max-w-3xl px-6 pb-10 text-center">
        <h1 className="font-orbitron text-5xl font-bold tracking-wide text-indigo-50 sm:text-6xl">
          Choose your ship
        </h1>

        <p className="mt-4 text-base uppercase tracking-wide text-indigo-300 sm:text-lg">
          Select your vehicle for the next flight
        </p>

        <div className="panel mt-8 grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <p className="panel__label sm:col-span-2">Hangar</p>
          {SHIPS.map((ship) => {
            const isSelected = selectedShip === ship.id

            return (
              <button
                key={ship.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => chooseShip(ship.id)}
                className={`chamfer-sm flex flex-col items-center border p-6 transition-all ${
                  isSelected
                    ? "border-[#ffb454] bg-[#ffb4541a] shadow-[0_0_25px_#ffb45433]"
                    : "border-[#ffb45447] hover:border-[#ffb454] hover:bg-[#ffb4540d]"
                }`}
              >
                <img
                  src={ship.image}
                  alt={ship.name}
                  className="h-40 w-full object-contain"
                />

                <h2 className="mt-4 font-orbitron text-xl font-semibold text-[#ffd58a]">
                  {ship.name}
                </h2>

                <p className="mt-2 text-sm text-indigo-200">
                  {ship.description}
                </p>

                <span className="mt-5 rounded-full border border-[#ffb454] px-5 py-2 text-sm font-semibold text-[#ffd58a]">
                  {isSelected ? "Selected" : "Select ship"}
                </span>
              </button>
            )
          })}
        </div>

        <HazardButton className="mt-10" onClick={() => onNavigate("home")}>
          Back to start
        </HazardButton>
      </section>
    </main>
  )
}
