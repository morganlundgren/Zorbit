import { useEffect, useState } from "react"
import { getMyProfile, resetLocalTestSession } from "@/lib/api"
import { LAUNCH_MS } from "@/lib/launch"
import { useSettings } from "@/lib/settings-context"
import { isLocalTestMode } from "@/lib/supabase"
import { listenForSounds } from "@/lib/sounds"
import ChooseName from "@/pages/ChooseName"
import Home from "@/pages/Home"
import Game from "@/pages/Game"
import RoundSummary from "@/pages/RoundSummary"
import Settings from "@/pages/Settings"
import Description from "@/pages/Description"

import ShipSelection from "@/pages/ShipSelection"

const SCREEN_STORAGE_KEY = "zorbit.screen.v1"
const SOUND_STORAGE_KEY = "zorbit.muted.v1"

/*
function loadScreen() {
	return "home"
}
*/

// återställer senaste sidan vid omladdning
// men visar startsidan först om applikationen startas om
// och klickar man på start-knappen så går den till där spelaren var senast
function loadScreen() {
	try {
		// lagrar vilken sida spelaren var senast på
		const saved = localStorage.getItem(SCREEN_STORAGE_KEY)
		const isReload = sessionStorage.getItem("zorbit.session.v1") === "active"
		if (isReload && ["home", "game", "summary", "settings", "ships", "description"].includes(saved)) {
			return saved === "summary" ? "game" : saved
		}

		// sessionStorage avgör om sidan laddas om i webbläsarsession
		// för ny applikationsstart visas alltid startsidan "Home"
		sessionStorage.setItem("zorbit.session.v1", "active")
		return "home"
	} catch {
		return "home"
	}
}

// läser om ljudet var avstängt senast eller inte
function loadMuted() {
	try {
		return localStorage.getItem(SOUND_STORAGE_KEY) === "true"
	} catch {
		return false
	}
}

// Enkel skärmväxling tills vi behöver riktig routing: home → game → summary, samt settings från menyn.
export default function App() {
	const [screen, setScreen] = useState(loadScreen)
	const [launching, setLaunching] = useState(false) // övergången från startsidan till spelet pågår
	const { values } = useSettings()
	const [answers, setAnswers] = useState([])
	const [muted, setMuted] = useState(loadMuted)
	const toggleMute = () => setMuted((m) => !m)
	useEffect(() => {
		if (!muted) return listenForSounds()
	}, [muted])
	const [nameStatus, setNameStatus] = useState("loading") // "loading", "needed", "ready"
	const [restarting, setRestarting] = useState(false)
	const [restartError, setRestartError] = useState(null)

	// hämtar automatisk sparade screen 
	useEffect(() => {
		try {
			localStorage.setItem(SCREEN_STORAGE_KEY, screen)
		} catch {
			// fungerar även om lokal lagring inte är tillgänglig.
		}
	}, [screen])

	// Byt till spelet när övergången är klar (skärmen räknas som "home" tills dess)
	useEffect(() => {
		if (!launching) return
		const id = setTimeout(() => {
			setScreen("game")
			setLaunching(false)
		}, LAUNCH_MS)
		return () => clearTimeout(id)
	}, [launching])

	// Utan rörelse (reglaget "Motion" på 0 %) byts sidan direkt
	function startGame() {
		if (values.motion === 0) setScreen("game")
		else setLaunching(true)
	}

	// spara ljudinställningen
	useEffect(() => {
		try {
			localStorage.setItem(SOUND_STORAGE_KEY, String(muted))
		} catch {
			// fungerar även om lokal lagring inte är tillgänglig.
		}
	}, [muted])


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

	if (screen === "summary") {
		return <RoundSummary answers={answers} onRestart={() => setScreen("home")} onPlayAgain={isLocalTestMode ? playAgain : undefined} restarting={restarting} restartError={restartError} />
	}

	if (screen === "settings") {
		return <Settings muted={muted} onToggleMute={toggleMute} onNavigate={setScreen} />
	}

	if (screen === "ships") {
		return <ShipSelection muted={muted} onToggleMute={toggleMute} onNavigate={setScreen} />
	}

	if (screen === "description") {
		return <Description muted={muted} onToggleMute={toggleMute} onNavigate={setScreen} />
	}

	// Under övergången ligger startsidan ovanpå spelsidan. Båda behåller sin plats i trädet,
	// så att varken hålet eller spelets bakgrund startar om när sidan byts.
	return (
		<>
			{(screen === "game" || launching) && (
				<Game
					key="game"
					arriving={launching}
					muted={muted}
					onToggleMute={toggleMute}
					onHome={() => setScreen("home")}
					onFinish={(result) => {
						setAnswers(result)
						setScreen("summary")
					}}
				/>
			)}
			{screen === "home" && (
				<Home key="home" launching={launching} muted={muted} onToggleMute={toggleMute} onStart={startGame} onNavigate={setScreen} />
			)}
		</>
	)
}
