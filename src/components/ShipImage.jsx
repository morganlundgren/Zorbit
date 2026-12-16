// Skeppsbilden. Vanliga skepp är en enkel bild. Skepp med `sprite` är ett spritesheet med flera bilder
// sida vid sida (t.ex. astronauten): vi visar en ruta åt gången (beskuren till `crop`) och byter ruta
// med CSS (se ".ship-sprite" i index.css), så samma komponent fungerar i spelet och i skeppsvalet.
export default function ShipImage({ ship, className = "", alt = "" }) {
  const { sprite } = ship
  if (!sprite) {
    return <img src={ship.image} alt={alt} className={className} draggable={false} />
  }

  const { sheetWidth, frames, crop } = sprite
  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      className={`ship-sprite ${className}`}
      style={{ aspectRatio: `${crop.width} / ${crop.height}`, "--frames": frames }}
    >
      <img
        src={ship.image}
        alt=""
        draggable={false}
        style={{
          width: `${(sheetWidth / crop.width) * 100}%`,
          left: `${(-crop.x / crop.width) * 100}%`,
          top: `${(-crop.y / crop.height) * 100}%`,
        }}
      />
    </div>
  )
}
