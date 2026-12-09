// Skeppen som spelaren kan välja mellan. Bilderna importeras (inte sökvägar som strängar) så att
// Vite tar med dem i bygget; "/src/assets/..." finns bara i dev-servern.
import shipImage from "@/assets/ship.png"
import ship2Image from "@/assets/ship2.png"

export const SHIP_STORAGE_KEY = "zorbit.selectedShip"

export const SHIPS = [
  { id: "ship", name: "Rocket", image: shipImage, description: "Your classic space rocket." },
  { id: "ship2", name: "Boat", image: ship2Image, description: "Explore the universe by boat." },
]

// Spelarens valda skepp (första skeppet om inget är valt eller om lagringen inte fungerar)
export function loadSelectedShip() {
  try {
    const id = localStorage.getItem(SHIP_STORAGE_KEY)
    return SHIPS.find((ship) => ship.id === id) ?? SHIPS[0]
  } catch {
    return SHIPS[0]
  }
}
