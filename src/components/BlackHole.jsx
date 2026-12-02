// Svart hål helt i CSS. Alla animationer använder bara transform/opacity
// (körs på GPU:n). Stilarna finns i index.css under ".black-hole".
export default function BlackHole({ className = "" }) {
  return (
    <div aria-hidden className={`black-hole ${className}`}>
      <div className="black-hole__glow" />
      <div className="black-hole__flare" />
      <div className="black-hole__ring" />
      <div className="black-hole__core" />
      <div className="black-hole__rim" />
      <div className="black-hole__disk">
        <div className="black-hole__disk-flow" />
      </div>
    </div>
  )
}
