
import { useState } from "react"
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import ShipImage from "@/components/ShipImage"
import HazardButton from "@/components/HazardButton"
import { SHIPS, SHIP_STORAGE_KEY, loadSelectedShip } from "@/lib/ships"

export default function ShipSelection({ muted, onToggleMute, onNavigate }) {
  const [selectedShip, setSelectedShip] = useState(() => loadSelectedShip().id)

  const current = SHIPS.find((ship) => ship.id === selectedShip) ?? SHIPS[0]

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
      {/* Fast mot fönstret så att hålet inte flyttar sig när sidan blir högre än skärmen */}
      <div aria-hidden className="fixed inset-0 -z-10">
        <HoleBackdrop />
      </div>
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

        <div className="panel mt-8 p-6 sm:p-8">
          {/* Stor förhandsvisning av det valda skeppet */}
          <div className="flex flex-col items-center">
            <div className="flex h-56 w-full items-center justify-center">
              <ShipImage
                ship={current}
                alt={current.name}
                className="h-full max-w-full object-contain drop-shadow-[0_0_18px_#ffb45455]"
              />
            </div>
            <h2 className="mt-4 font-orbitron text-2xl font-semibold text-[#ffd58a]">
              {current.name}
            </h2>
          </div>

          {/* Miniatyrer: klicka för att byta skepp (valet sparas direkt) */}
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {SHIPS.map((ship) => {
              const isSelected = selectedShip === ship.id

              return (
                <button
                  key={ship.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={ship.name}
                  title={ship.name}
                  onClick={() => chooseShip(ship.id)}
                  className={`flex aspect-square items-center justify-center rounded-xl border p-2 transition-all ${
                    isSelected
                      ? "border-[#ffb454] bg-[#ffb4541a] shadow-[0_0_20px_#ffb45433]"
                      : "border-[#ffb45447] hover:border-[#ffb454] hover:bg-[#ffb4540d]"
                  }`}
                >
                  <div className="flex h-full w-full items-center justify-center">
                    <ShipImage ship={ship} className="h-full max-w-full object-contain" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <HazardButton className="mt-10" onClick={() => onNavigate("home")}>
          Back to start
        </HazardButton>
      </section>
    </main>
  )
}
