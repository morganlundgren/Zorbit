// Skeppen som spelaren kan välja mellan. Bilderna importeras (inte sökvägar som strängar) så att
// Vite tar med dem i bygget; "/src/assets/..." finns bara i dev-servern.
import shipModelImage from "@/assets/shipModel.png"
import boatModelImage from "@/assets/boatModel.png"
import boatSelectionImage from "@/assets/boatSelectionIcon.png"

export const SHIP_STORAGE_KEY = "zorbit.selectedShip"

// image = modellen som används i spelet (vriden för flygning), selectionImage = bilden i skeppsvalet
export const SHIPS = [
  { id: "ship", name: "Rocket", image: shipModelImage, selectionImage: shipModelImage, description: "Your classic space rocket." },
  { id: "ship2", name: "Boat", image: boatModelImage, selectionImage: boatSelectionImage, description: "Explore the universe by boat." },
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
