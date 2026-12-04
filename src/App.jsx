
import { getOrCreatePlayer } from '@/services/authService'

import { useState, useEffect } from "react"
import Home from "@/pages/Home"
import Game from "@/pages/Game"
import RoundSummary from "@/pages/RoundSummary"
import Settings from "@/pages/Settings"

import {getGameState, createGameState, updateGameState,} from '@/services/gameStateService'

// Enkel skärmväxling tills vi behöver riktig routing.
export default function App() {
  const [screen, setScreen] = useState("home")
  const [answers, setAnswers] = useState([])
  const [muted, setMuted] = useState(false)

  // Supabase: spelarens identitet
  const [player, setPlayer] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  const [gameState, setGameState] = useState(null)

  async function handleGameStateChange(updates) {
    if (!gameState?.id) {
      console.error("No game session found!")
      return
    }

    try {
      const updatedGame = await updateGameState(gameState.id, updates)

      setGameState(updatedGame)

      console.log("Game saved successfully:", updatedGame)
    } catch (error) {
      console.error("Game save failed:", error)
    }
  }

  // Supabase - hämta eller skapa anonym spelare
  useEffect(() => {
    async function initializePlayer() {
      try {
        const currentPlayer = await getOrCreatePlayer()
        setPlayer(currentPlayer)

        console.log('Player initialized:', currentPlayer.id)

        // Hämta spelarens sparade spelstatus
        let savedGameState = await getGameState(currentPlayer.id)

        console.log('Saved game state:', savedGameState)

        // Skapa en ny spelomgång om ingen finns
        if (!savedGameState) {
          savedGameState = await createGameState(currentPlayer.id)
          console.log('New game state created:', savedGameState)
        }
        setGameState(savedGameState)
        setAnswers(savedGameState.answers || [])
        setScreen(savedGameState.screen || "home")
      } catch (error) {
        console.error('Player initialization failed:', error)
        setAuthError(error.message)
      } finally {
        setAuthLoading(false)
      }
    }

    initializePlayer()
  }, [])

  const toggleMute = () => setMuted((m) => !m)

  function handleNavigate(nextScreen) {
    setScreen(nextScreen)
    handleGameStateChange({ screen: nextScreen })
  }
  // Vänta tills spelarens identitet är klar
  if (authLoading) {
    return <div>Initializing player...</div>
  }

  // Visa fel om autentiseringen misslyckades
  if (authError) {
    return <div>Could not initialize player: {authError}</div>
  }

  if (screen === "game") {
    return (
      <Game
        muted={muted}
        onToggleMute={toggleMute}
        initialGameState={gameState}
        onGameStateChange={handleGameStateChange}
        onFinish={(result) => {
          setAnswers(result)
          handleNavigate("summary")
        }}
      />
    )
  }

  if (screen === "summary") {
    return <RoundSummary answers={answers} onRestart={() => handleNavigate("home")} />
  }

  if (screen === "settings") {
    return <Settings muted={muted} onToggleMute={toggleMute} onNavigate={handleNavigate} />
  }

  return (
    <Home
      muted={muted}
      onToggleMute={toggleMute}
      onStart={() => handleNavigate(gameState?.status==="completed"? "summary" : "game")}
      onNavigate={handleNavigate}
    />
  )
}
