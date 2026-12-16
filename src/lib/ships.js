// Skeppen som spelaren kan välja mellan. Bilderna importeras (inte sökvägar som strängar) så att
// Vite tar med dem i bygget; "/src/assets/..." finns bara i dev-servern.
import shipModelImage from "@/assets/shipModel.png"
import boatImage from "@/assets/boatModel.png"
import pixelRocketImage from "@/assets/pixelRocket.svg"
import escapePodImage from "@/assets/nodkupol.svg"
import paperPlaneImage from "@/assets/paperplane.svg"
import astronautImage from "@/assets/astronaut.svg"

export const SHIP_STORAGE_KEY = "zorbit.selectedShip"

// Skepp med `sprite` är animerade spritesheets (se ShipImage). Samma bild används i skeppsvalet och i spelet; båten är ritad liggande och vrids i spelet med CSS
export const SHIPS = [
  { id: "ship", name: "Rocket", image: shipModelImage },
  { id: "ship2", name: "Boat", image: boatImage },
  { id: "ship3", name: "Pixel rocket", image: pixelRocketImage },
  { id: "ship4", name: "Escape pod", image: escapePodImage },
  {
    id: "ship5",
    name: "Astronaut",
    image: astronautImage,
    // Spritesheet med två rutor på 32×32 sida vid sida; crop är själva astronauten i första rutan
    sprite: { sheetWidth: 64, frames: 2, crop: { x: 7, y: 2, width: 23, height: 28 } },
  },
  { id: "ship6", name: "Paper plane", image: paperPlaneImage },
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
