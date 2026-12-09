import { useId } from "react"
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import HazardButton from "@/components/HazardButton"
import { FX_KEYS, PRESETS, useSettings } from "@/lib/settings-context"

const SLIDERS = {
  particles: {
    label: "Particles",
    help: "Matter spiralling into the black hole. Fewer particles is the biggest speed-up on slow computers.",
  },
  pulse: {
    label: "Blinking lights",
    help: "Pulsing glow and button flashes. At 0% the light stays steady.",
  },
  motion: {
    label: "Motion",
    help: "Speed of the drifting light band, moving button stripes and the rocket flame. At 0% everything stands still.",
  },
  glow: {
    label: "Glow",
    help: "Brightness of the halo around the black hole.",
  },
}

function Slider({ id, label, help, value, onChange }) {
  const helpId = `${id}-help`
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-orbitron text-lg font-semibold text-[#ffd58a]">
          {label}
        </label>
        <output htmlFor={id} className="text-lg tabular-nums text-indigo-50">
          {value}%
        </output>
      </div>
      <input
        id={id}
        type="range"
        min="0"
        max="100"
        step="5"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={helpId}
        className="fx-slider mt-2"
        style={{ "--fill": `${value}%` }}
      />
      <p id={helpId} className="mt-1 text-sm text-indigo-200">
        {help}
      </p>
    </div>
  )
}

export default function Settings({ muted, onToggleMute, onNavigate }) {
  const { values, auto, quality, setValue, applyPreset, reset, setAuto, retryQuality } = useSettings()
  const uid = useId()
  const activePreset = Object.keys(PRESETS).find((name) =>
    FX_KEYS.every((k) => PRESETS[name][k] === values[k]),
  )

  return (
    <main className="home relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white">
      <HoleBackdrop />
      <NavBar active="settings" onNavigate={onNavigate} muted={muted} onToggleMute={onToggleMute} />

      <section className="relative z-10 mt-2 w-full max-w-2xl px-6 pb-10 text-center">
        <h1 className="font-orbitron text-5xl font-bold tracking-wide text-indigo-50 sm:text-6xl">Settings</h1>
        <p className="mt-4 text-base uppercase tracking-wide text-indigo-300 sm:text-lg">
          Tune the visual effects to your device
        </p>

        <div className="panel mt-8 p-6 text-left sm:p-8">
          <p className="panel__label mb-4">Systems</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-orbitron text-xl font-semibold text-indigo-50">Effects</h2>
            <div role="group" aria-label="Presets" className="flex gap-2">
              {Object.keys(PRESETS).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={activePreset === name}
                  onClick={() => applyPreset(name)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                    activePreset === name
                      ? "border-[#ffb454] bg-[#ffb45426] text-[#ffd58a]"
                      : "border-[#ffb45447] text-indigo-100 hover:border-[#ffb454] hover:text-white"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-7">
            {Object.entries(SLIDERS).map(([key, { label, help }]) => (
              <Slider
                key={key}
                id={`${uid}-${key}`}
                label={label}
                help={help}
                value={values[key]}
                onChange={(v) => setValue(key, v)}
              />
            ))}
          </div>

          <hr className="my-7 border-[#ffb45433]" />

          <div className="flex items-start justify-between gap-4">
            <div>
              <p id={`${uid}-auto`} className="font-orbitron text-lg font-semibold text-[#ffd58a]">
                Automatic performance
              </p>
              <p className="mt-1 text-sm text-indigo-200">
                If the page runs slowly, switch off particles and the heavy glow animations by itself.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={auto}
              aria-labelledby={`${uid}-auto`}
              onClick={() => setAuto(!auto)}
              className={`fx-switch ${auto ? "fx-switch--on" : ""}`}
            >
              <span className="fx-switch__knob" />
            </button>
          </div>

          {auto && quality === "low" && (
            <div role="status" className="mt-5 chamfer-sm border border-[#ffb45447] bg-[#ffb4540f] p-4 text-sm text-indigo-100">
              <p>
                <span className="font-semibold text-[#ffd58a]">Performance mode is active.</span> The page was running
                slowly, so particles and glow animations were switched off automatically.
              </p>
              <button
                type="button"
                onClick={retryQuality}
                className="mt-3 rounded-full border border-[#ffb454] px-4 py-1.5 font-semibold text-[#ffd58a] transition-colors hover:bg-[#ffb45426]"
              >
                Try full effects again
              </button>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-4 text-sm text-indigo-200">
            <p>Changes apply instantly and are saved on this device.</p>
            <button
              type="button"
              onClick={reset}
              className="shrink-0 rounded-full border border-[#ffb45447] px-4 py-1.5 font-semibold text-indigo-100 transition-colors hover:border-[#ffb454] hover:text-white"
            >
              Reset
            </button>
          </div>
        </div>

        <HazardButton className="mt-10" onClick={() => onNavigate("home")}>
          Back to start
        </HazardButton>
      </section>
    </main>
  )
}
