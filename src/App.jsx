import { useState } from "react"
import Home from "@/pages/Home"
import Game from "@/pages/Game"
import RoundSummary from "@/pages/RoundSummary"

// Enkel skärmväxling tills vi behöver riktig routing: home → game → summary.
export default function App() {
  const [screen, setScreen] = useState("home")
  const [answers, setAnswers] = useState([])
  const [muted, setMuted] = useState(false)
  const toggleMute = () => setMuted((m) => !m)

  if (screen === "game") {
    return (
      <Game
        muted={muted}
        onToggleMute={toggleMute}
        onFinish={(result) => {
          setAnswers(result)
          setScreen("summary")
        }}
      />
    )
  }

  if (screen === "summary") {
    return <RoundSummary answers={answers} onRestart={() => setScreen("home")} />
  }

  return <Home muted={muted} onToggleMute={toggleMute} onStart={() => setScreen("game")} />
}
