
import ShipImage from "@/components/ShipImage"
import { SHIPS } from "@/lib/ships"

// Varje skepp får en egen startposition, färdriktning och hastighet.
const FLIGHTS = [
  {
    top: "8%",
    left: "-8%",
    travelX: "115vw",
    travelY: "75vh",
    duration: "43s",
    delay: "-12s",
    rotation: "-25deg",
  },
  {
    top: "105%",
    left: "78%",
    travelX: "-105vw",
    travelY: "-100vh",
    duration: "51s",
    delay: "-28s",
    rotation: "35deg",
  },
  {
    top: "-10%",
    left: "40%",
    travelX: "45vw",
    travelY: "115vh",
    duration: "47s",
    delay: "-6s",
    rotation: "10deg",
  },
  {
    top: "35%",
    left: "110%",
    travelX: "-120vw",
    travelY: "35vh",
    duration: "39s",
    delay: "-21s",
    rotation: "-40deg",
  },
  {
    top: "110%",
    left: "12%",
    travelX: "85vw",
    travelY: "-110vh",
    duration: "55s",
    delay: "-35s",
    rotation: "20deg",
  },
]

export default function FloatingShips({ selectedShipId,launching=false }) {
  // Visa alla skepp utom det som spelaren har valt.
  const ships = SHIPS.filter((ship) => ship.id !== selectedShipId)

  return (
    <div className="home-floating-ships" aria-hidden="true" data-launching={launching}>
      {ships.map((ship, index) => {
        const flight = FLIGHTS[index]

        return (
          <div
            key={ship.id}
            className="home-floating-ship"
            style={{
              top: flight.top,
              left: flight.left,
              width: index % 2 === 0 ? "22px" : "26px",
              "--travel-x": flight.travelX,
              "--travel-y": flight.travelY,
              "--float-duration": flight.duration,
              "--float-delay": flight.delay,
              "--float-rotation": flight.rotation,
            }}
          >
            <ShipImage ship={ship} />
          </div>
        )
      })}
    </div>
  )
}
