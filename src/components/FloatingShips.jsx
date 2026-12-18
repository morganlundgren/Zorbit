
import ShipImage from "@/components/ShipImage"
import { SHIPS } from "@/lib/ships"
import { useEffect } from "react"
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

export default function FloatingShips({ selectedShipId, launching = false }) {
    // Visa alla skepp utom det som spelaren har valt.
    const ships = SHIPS.filter((ship) => ship.id !== selectedShipId)

    // När övergången börjar sugs alla bakgrundsskepp in mot det svarta hålet.
    useEffect(() => {
        if (!launching) return

        const container = document.querySelector(".home-floating-ships")
        const home = container?.closest(".home")
        const hole = home?.querySelector(":scope > .black-hole")

        if (!container || !hole) return

        const holeRect = hole.getBoundingClientRect()
        const holeX = holeRect.left + holeRect.width / 2
        const holeY = holeRect.top + holeRect.height / 2

        const elements = container.querySelectorAll(".home-floating-ship")

        elements.forEach((element, index) => {
            const rect = element.getBoundingClientRect()
            const shipX = rect.left + rect.width / 2
            const shipY = rect.top + rect.height / 2

            const currentTransform = getComputedStyle(element).transform
            const currentOpacity = getComputedStyle(element).opacity

            const distanceX = holeX - shipX
            const distanceY = holeY - shipY

            element.style.transformOrigin = "center"

            element.animate(
                [
                    {
                        transform: currentTransform,
                        opacity: currentOpacity,
                    },
                    {
                        transform: `translate(${distanceX}px, ${distanceY}px) rotate(720deg) scale(0.02)`,
                        opacity: 0,
                    },
                ],
                {
                    duration: 1150,
                    delay: index * 100,
                    easing: "cubic-bezier(0.5, 0, 1, 0.5)",
                    fill: "forwards",
                }
            )
        })
    }, [launching])
    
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
