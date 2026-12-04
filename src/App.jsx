import { useEffect, useState } from "react"
import { getMyProfile, resetLocalTestSession } from "@/lib/api"
import { isLocalTestMode } from "@/lib/supabase"
import ChooseName from "@/pages/ChooseName"
import Home from "@/pages/Home"
import Game from "@/pages/Game"
import RoundSummary from "@/pages/RoundSummary"
import Settings from "@/pages/Settings"

// Enkel skärmväxling tills vi behöver riktig routing: home → game → summary, samt settings från menyn.
export default function App() {
	const [screen, setScreen] = useState("home")
	const [answers, setAnswers] = useState([])
	const [muted, setMuted] = useState(false)
	const toggleMute = () => setMuted((m) => !m)
	const [nameStatus, setNameStatus] = useState("loading") // "loading", "needed", "ready"
	const [restarting, setRestarting] = useState(false)
	const [restartError, setRestartError] = useState(null)

	async function playAgain() {
		if (restarting) return
		setRestarting(true)
		setRestartError(null)
		try {
			await resetLocalTestSession()
			setAnswers([])
			setScreen("game")
		} catch (error) {
			console.error("Kunde inte starta en ny testsession:", error)
			setRestartError(error)
		} finally {
			setRestarting(false)
		}
	}

	useEffect(() => {
		getMyProfile()
			.then((profile) => setNameStatus(profile.display_name ? "ready" : "needed"))
			.catch((err) => {
				console.error("Kunde inte hämta profilen:", err)
				setNameStatus("ready")
			})
	}, [])

	if (nameStatus === "loading") {
		return (
			<main className="game-bg relative isolate flex min-h-screen items-center justify-center overflow-hidden px-6 font-grotesk text-white">
				<p className="text-lg text-indigo-50">Loading...</p>
			</main>
		)
	}

	if (nameStatus === "needed") {
		return <ChooseName onDone={() => setNameStatus("ready")} />
	}

	if (screen === "game") {
		return (
			<Game
				muted={muted}
				onToggleMute={toggleMute}
				onHome={() => setScreen("home")}
				onFinish={(result) => {
					setAnswers(result)
					setScreen("summary")
				}}
			/>
		)
	}

	if (screen === "summary") {
		return <RoundSummary answers={answers} onRestart={() => setScreen("home")} onPlayAgain={isLocalTestMode ? playAgain : undefined} restarting={restarting} restartError={restartError} />
	}

	if (screen === "settings") {
		return <Settings muted={muted} onToggleMute={toggleMute} onNavigate={setScreen} />
	}

	return <Home muted={muted} onToggleMute={toggleMute} onStart={() => setScreen("game")} onNavigate={setScreen} />
}
