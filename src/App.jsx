import { useEffect, useRef, useState } from 'react'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { createAudioEngine } from './audio.js'
import cupcakeIllustration from './assets/cupcake.svg'
import cookieIllustration from './assets/cookie.svg'
import playDonut from './assets/play-donut.svg'
import playDonutBitten from './assets/play-donut-bitten.svg'
import strawberryIllustration from './assets/strawberry.svg'
import sugarSparkles from './assets/sugar-sparkles.json'
import './App.css'

const stickers = [
  { emoji: '🍓', name: 'Moranguinho', color: 'strawberry' },
  { emoji: '🐱', name: 'Gatinha', color: 'kitty' },
  { emoji: '🌷', name: 'Tulipinha', color: 'tulip' },
  { emoji: '🍒', name: 'Cerejinhas', color: 'cherry' },
  { emoji: '🧁', name: 'Cupcake', color: 'cupcake' },
  { emoji: '🐰', name: 'Coelhinha', color: 'bunny' },
  { emoji: '🍑', name: 'Pêssego', color: 'peach' },
  { emoji: '🧸', name: 'Ursinho', color: 'teddy' },
  { emoji: '🍮', name: 'Pudim', color: 'pudding' },
  { emoji: '🌼', name: 'Florinha', color: 'flower' },
  { emoji: '🍦', name: 'Sorvetinho', color: 'icecream' },
  { emoji: '🐸', name: 'Sapinho', color: 'frog' },
  { emoji: '🍰', name: 'Bolo', color: 'cake' },
  { emoji: '🎀', name: 'Lacinho', color: 'bow' },
  { emoji: '🐥', name: 'Pintinho', color: 'chick' },
  { emoji: '🍋', name: 'Limonada', color: 'lemon' },
  { emoji: '🐼', name: 'Pandinha', color: 'panda' },
  { emoji: '🍪', name: 'Biscoitinho', color: 'cookie' },
]

function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function makeDeck(level) {
  const pairCount = Math.min(4, 2 + level - 1)
  return shuffle(
    stickers.slice(0, pairCount).flatMap((sticker, index) => [
      { ...sticker, id: `${level}-${index}-a` },
      { ...sticker, id: `${level}-${index}-b` },
    ]),
  )
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

function Card({ card, isFlipped, isMatched, isShining, isShuffling, shuffleIndex, onClick }) {
  return (
    <button
      type="button"
      className={`memory-card ${isFlipped || isMatched ? 'is-flipped' : ''} ${isMatched ? 'is-matched' : ''} ${isShining ? 'is-shining' : ''} ${isShuffling ? 'is-shuffling' : ''}`}
      onClick={onClick}
      disabled={isMatched || isShuffling}
      aria-label={isFlipped || isMatched ? card.name : 'Virar carta'}
      aria-pressed={isFlipped || isMatched}
      style={{
        '--shuffle-delay': `${shuffleIndex * 24}ms`,
        '--shuffle-out': shuffleIndex % 2 === 0 ? '42px' : '-42px',
        '--shuffle-cross': shuffleIndex % 2 === 0 ? '-30px' : '30px',
      }}
    >
      <span className="card-inner">
        <span className="card-face card-back" aria-hidden="true">
          <span className="back-stamp">♡</span>
          <span className="back-bow">🎀</span>
          <span className="back-dots">✿ · ✧ · ✿</span>
        </span>
        <span className={`card-face card-front ${card.color}`} aria-hidden="true">
          <span className="sticker-sparkle sparkle-one">✦</span>
          <span className="sticker-emoji">{card.emoji}</span>
          <span className="sticker-name">{card.name}</span>
          <span className="sticker-sparkle sparkle-two">✧</span>
        </span>
      </span>
    </button>
  )
}

function Footer() {
  return <footer className="watermark">made by @ivitoriamunix</footer>
}

function AudioWidget({
  className = '',
  audioPanelOpen,
  onTogglePanel,
  musicEnabled,
  effectsEnabled,
  musicVolume,
  effectsVolume,
  onToggleMusic,
  onToggleEffects,
  onToggleAllAudio,
  onMusicVolumeChange,
  onEffectsVolumeChange,
}) {
  const isMuted = !musicEnabled && !effectsEnabled

  return (
    <div className={`audio-widget ${className}`}>
      <button
        type="button"
        className="audio-trigger"
        aria-expanded={audioPanelOpen}
        aria-label={audioPanelOpen ? 'Fechar configurações' : 'Abrir configurações'}
        onClick={onTogglePanel}
      >
        <svg className="audio-trigger-icon" viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="M13.1 2.8h5.8l.8 3.1c.8.3 1.6.6 2.3 1l3-1.1 2.9 5-2.3 2.2a10 10 0 0 1 0 2.6l2.3 2.2-2.9 5-3-1.1c-.7.4-1.5.8-2.3 1l-.8 3.1h-5.8l-.8-3.1c-.8-.3-1.6-.6-2.3-1l-3 1.1-2.9-5 2.3-2.2a10 10 0 0 1 0-2.6l-2.3-2.2 2.9-5 3 1.1c.7-.4 1.5-.8 2.3-1l.8-3.1Z"
            fill="#fff0d0"
            stroke="#a93f66"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="14.3" r="4.3" fill="#ec668e" stroke="#fff9e9" strokeWidth="1.5" />
          <circle cx="16" cy="14.3" r="1.35" fill="#fff5df" />
        </svg>
      </button>
      {audioPanelOpen && (
        <section className="audio-panel" aria-label="Configurações de áudio">
          <div className="audio-panel-heading"><span>♫</span><strong>som do jogo</strong></div>
          <button type="button" className="audio-master-toggle" aria-pressed={isMuted} onClick={onToggleAllAudio}>
            <span aria-hidden="true">{isMuted ? '♫' : '♪'}</span>
            <span>{isMuted ? 'Ativar todo o som' : 'Silenciar tudo'}</span>
          </button>
          <div className="audio-option">
            <button type="button" className="audio-toggle" aria-pressed={musicEnabled} onClick={onToggleMusic}>
              <span className="audio-option-icon">♫</span>
              <span>Música de fundo</span>
              <strong>{musicEnabled ? 'ligada' : 'desligada'}</strong>
            </button>
            <label className="audio-volume">
              <span>Volume da música <b>{Math.round(musicVolume * 100)}%</b></span>
              <input type="range" min="0" max="100" value={Math.round(musicVolume * 100)} onChange={onMusicVolumeChange} aria-label="Volume da música" />
            </label>
          </div>
          <div className="audio-option">
            <button type="button" className="audio-toggle" aria-pressed={effectsEnabled} onClick={onToggleEffects}>
              <span className="audio-option-icon">✧</span>
              <span>Efeitos sonoros</span>
              <strong>{effectsEnabled ? 'ligados' : 'desligados'}</strong>
            </button>
            <label className="audio-volume">
              <span>Volume dos efeitos <b>{Math.round(effectsVolume * 100)}%</b></span>
              <input type="range" min="0" max="100" value={Math.round(effectsVolume * 100)} onChange={onEffectsVolumeChange} aria-label="Volume dos efeitos sonoros" />
            </label>
          </div>
        </section>
      )}
    </div>
  )
}

function App() {
  const [screen, setScreen] = useState('home')
  const [homeScale, setHomeScale] = useState(1)
  const [level, setLevel] = useState(1)
  const [deck, setDeck] = useState([])
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [points, setPoints] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [penalty, setPenalty] = useState(0)
  const [now, setNow] = useState(0)
  const [celebrating, setCelebrating] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [lost, setLost] = useState(false)
  const [completionStats, setCompletionStats] = useState({ time: 0, score: 0 })
  const [isShuffling, setIsShuffling] = useState(false)
  const [shuffleOffsets, setShuffleOffsets] = useState({})
  const [audioPanelOpen, setAudioPanelOpen] = useState(false)
  const [musicEnabled, setMusicEnabled] = useState(true)
  const [effectsEnabled, setEffectsEnabled] = useState(true)
  const [musicVolume, setMusicVolume] = useState(0.3)
  const [effectsVolume, setEffectsVolume] = useState(0.65)
  const [message, setMessage] = useState('')
  const [playHovered, setPlayHovered] = useState(false)
  const [playStarting, setPlayStarting] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const startedAt = useRef(null)
  const consecutiveMisses = useRef(0)
  const musicMistakesSinceMatch = useRef(0)
  const audioRef = useRef(null)
  const playTransitionTimeout = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    function updateHomeScale() {
      if (window.innerWidth <= 760) {
        setHomeScale(1)
        return
      }

      const nextScale = Math.min(
        1,
        (window.innerWidth - 24) / 1120,
        (window.innerHeight - 24) / 800,
      )
      setHomeScale(Math.max(0.52, nextScale))
    }

    updateHomeScale()
    window.addEventListener('resize', updateHomeScale)
    return () => window.removeEventListener('resize', updateHomeScale)
  }, [])
  const [lastPairAt, setLastPairAt] = useState(0)
  const firstCardTimeout = useRef(null)
  const compareTimeout = useRef(null)
  const levelTimeout = useRef(null)
  const shuffleChangeTimeout = useRef(null)
  const shuffleEndTimeout = useRef(null)
  const matchedRef = useRef([])
  const deckRef = useRef(deck)
  const busy = useRef(false)

  useEffect(() => {
    if (screen !== 'game') return undefined

    const timer = window.setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)
      const currentElapsed = Math.floor((currentTime - startedAt.current) / 1000) + penalty
      setElapsed(currentElapsed)
      if (currentElapsed >= 300 && !completed && !lost) {
        window.clearTimeout(firstCardTimeout.current)
        window.clearTimeout(compareTimeout.current)
        window.clearTimeout(levelTimeout.current)
        busy.current = true
        setLost(true)
      }
      if (audioRef.current) {
        audioRef.current.setMusicIntensity(musicMistakesSinceMatch.current)
      }
    }, 250)

    return () => window.clearInterval(timer)
  }, [screen, penalty, completed, lost])

  useEffect(
    () => () => {
      window.clearTimeout(firstCardTimeout.current)
      window.clearTimeout(compareTimeout.current)
      window.clearTimeout(levelTimeout.current)
      window.clearTimeout(shuffleChangeTimeout.current)
      window.clearTimeout(shuffleEndTimeout.current)
      window.clearTimeout(playTransitionTimeout.current)
      if (audioRef.current) audioRef.current.dispose()
    },
    [],
  )

  const idlePenalty = lastPairAt
    ? Math.floor(Math.max(0, now - lastPairAt) / 5000)
    : 0
  const score = Math.max(0, points - idlePenalty)
  const pairCount = deck.length / 2
  const foundPairs = matched.length / 2
  const columns = deck.length <= 10
    ? deck.length / 2
    : Math.min(5, Math.ceil(Math.sqrt(deck.length)))
  const showPlayEffects = (playHovered || playStarting) && !prefersReducedMotion

  function playSound(name) {
    if (audioRef.current) audioRef.current.playSfx(name)
  }

  function startAudio(soundEffect = 'start') {
    try {
      if (!audioRef.current) audioRef.current = createAudioEngine()
    } catch (error) {
      console.error('Não foi possível criar o áudio do jogo.', error)
      setMessage('Áudio indisponível neste navegador.')
      return
    }

    const audio = audioRef.current
    audio.setMusicEnabled(musicEnabled)
    audio.setEffectsEnabled(effectsEnabled)
    audio.setMusicVolume(musicVolume)
    audio.setEffectsVolume(effectsVolume)
    audio.setMusicIntensity(0)
    audio.start()
      .then(() => {
        if (soundEffect) audio.playSfx(soundEffect)
      })
      .catch((error) => {
        console.error('Não foi possível iniciar o áudio do jogo.', error)
        setMessage('Não foi possível iniciar o áudio.')
      })
  }

  function playHoverSound() {
    try {
      if (!audioRef.current) audioRef.current = createAudioEngine()
      const audio = audioRef.current
      audio.setMusicEnabled(musicEnabled)
      audio.setEffectsEnabled(effectsEnabled)
      audio.setMusicVolume(musicVolume)
      audio.setEffectsVolume(effectsVolume)
      audio.start()
        .then(() => audio.playSfx('hover'))
        .catch(() => {})
    } catch {
      // Browsers may block sound until the first click or key press.
    }
  }

  function toggleMusic() {
    const enabled = !musicEnabled
    setMusicEnabled(enabled)
    if (audioRef.current) {
      audioRef.current.setMusicEnabled(enabled)
      audioRef.current.playSfx('click')
    }
  }

  function toggleEffects() {
    const enabled = !effectsEnabled
    setEffectsEnabled(enabled)
    if (audioRef.current) {
      audioRef.current.setEffectsEnabled(enabled)
      audioRef.current.playSfx('click')
    }
  }

  function toggleAllAudio() {
    const enabled = !musicEnabled && !effectsEnabled
    setMusicEnabled(enabled)
    setEffectsEnabled(enabled)
    if (audioRef.current) {
      audioRef.current.setMusicEnabled(enabled)
      audioRef.current.setEffectsEnabled(enabled)
      if (enabled) audioRef.current.playSfx('click')
    }
  }

  function changeMusicVolume(event) {
    const volume = Number(event.currentTarget.value) / 100
    setMusicVolume(volume)
    if (audioRef.current) audioRef.current.setMusicVolume(volume)
  }

  function changeEffectsVolume(event) {
    const volume = Number(event.currentTarget.value) / 100
    setEffectsVolume(volume)
    if (audioRef.current) audioRef.current.setEffectsVolume(volume)
  }

  function beginGame(audioAlreadyStarted = false) {
    window.clearTimeout(firstCardTimeout.current)
    window.clearTimeout(compareTimeout.current)
    window.clearTimeout(levelTimeout.current)
    window.clearTimeout(shuffleChangeTimeout.current)
    window.clearTimeout(shuffleEndTimeout.current)
    const firstDeck = makeDeck(1)
    setDeck(firstDeck)
    deckRef.current = firstDeck
    setLevel(1)
    setFlipped([])
    setMatched([])
    matchedRef.current = []
    setPoints(0)
    setPenalty(0)
    setElapsed(0)
    setNow(Date.now())
    startedAt.current = Date.now()
    consecutiveMisses.current = 0
    musicMistakesSinceMatch.current = 0
    setLastPairAt(Date.now())
    busy.current = false
    setCelebrating(false)
    setCompleted(false)
    setLost(false)
    setIsShuffling(false)
    if (audioRef.current) audioRef.current.setMusicIntensity(0)
    if (!audioAlreadyStarted) {
      setMessage('')
      startAudio()
    }
    setScreen('game')
  }

  function handlePlayClick() {
    if (playTransitionTimeout.current !== null) return

    startAudio('click')
    setPlayStarting(true)
    playTransitionTimeout.current = window.setTimeout(() => {
      playTransitionTimeout.current = null
      setPlayHovered(false)
      setPlayStarting(false)
      beginGame(true)
    }, prefersReducedMotion ? 100 : 380)
  }

  function resetLevel() {
    playSound('click')
    consecutiveMisses.current = 0
    musicMistakesSinceMatch.current = 0
    if (audioRef.current) audioRef.current.setMusicIntensity(0)
    window.clearTimeout(firstCardTimeout.current)
    window.clearTimeout(compareTimeout.current)
    window.clearTimeout(levelTimeout.current)
    window.clearTimeout(shuffleChangeTimeout.current)
    window.clearTimeout(shuffleEndTimeout.current)
    setFlipped([])
    setMatched([])
    matchedRef.current = []
    busy.current = false
    setCelebrating(false)
    setIsShuffling(false)
    setMessage('')
    const nextDeck = makeDeck(level)
    setDeck(nextDeck)
    deckRef.current = nextDeck
  }

  function shuffleCards() {
    if (isShuffling) return

    playSound('click')
    const nextDeck = shuffle(deckRef.current)
    setShuffleOffsets(
      Object.fromEntries(deckRef.current.map((card, index) => [card.id, index])),
    )
    setIsShuffling(true)
    shuffleChangeTimeout.current = window.setTimeout(() => {
      deckRef.current = nextDeck
      setDeck(nextDeck)
    }, 240)
    shuffleEndTimeout.current = window.setTimeout(() => {
      setIsShuffling(false)
    }, deckRef.current.length * 24 + 560)
  }

  function revealCard(card) {
    if (busy.current || matchedRef.current.includes(card.id) || flipped.includes(card.id)) return

    playSound('flip')

    if (flipped.length === 0) {
      setFlipped([card.id])
      firstCardTimeout.current = window.setTimeout(() => {
        setFlipped((current) => current.filter((id) => id !== card.id))
      }, 1000)
      return
    }

    window.clearTimeout(firstCardTimeout.current)
    const firstCard = deckRef.current.find((item) => item.id === flipped[0])
    const currentFlipped = [flipped[0], card.id]
    setFlipped(currentFlipped)
    busy.current = true

    if (firstCard && firstCard.name === card.name) {
      playSound('match')
      consecutiveMisses.current = 0
      musicMistakesSinceMatch.current = 0
      if (audioRef.current) audioRef.current.setMusicIntensity(0)
      const nextMatched = [...matchedRef.current, ...currentFlipped]
      matchedRef.current = nextMatched
      setMatched(nextMatched)
      setPoints((current) => current + 20)
      setLastPairAt(Date.now())
      setFlipped([])
      setMessage('Par encontrado! +20')
      window.setTimeout(() => setMessage(''), 1200)

      if (nextMatched.length === deckRef.current.length) {
        setCelebrating(true)
        busy.current = true
        levelTimeout.current = window.setTimeout(() => {
          if (level >= 3) {
            setCelebrating(false)
            setCompletionStats({
              time: Math.floor((Date.now() - startedAt.current) / 1000) + penalty,
              score: points + 20,
            })
            setCompleted(true)
            busy.current = false
            return
          }
          const nextLevel = level + 1
          const nextDeck = makeDeck(nextLevel)
          deckRef.current = nextDeck
          setDeck(nextDeck)
          setLevel(nextLevel)
          setMatched([])
          matchedRef.current = []
          setFlipped([])
          setCelebrating(false)
          setMessage('Fase concluída! ✨')
          busy.current = false
          playSound('level')
          window.setTimeout(() => setMessage(''), 1600)
        }, 1400)
      } else {
        busy.current = false
      }
      return
    }

    playSound('miss')
    consecutiveMisses.current += 1
    musicMistakesSinceMatch.current += 1
    const timePenalty = consecutiveMisses.current % 3 === 0 ? 20 : 10
    setPenalty((current) => current + timePenalty)
    setMessage(timePenalty === 20 ? 'Terceiro erro seguido! +20 segundos' : 'Quase! +10 segundos')
    compareTimeout.current = window.setTimeout(() => {
      setFlipped([])
      busy.current = false
      setMessage('')
    }, 950)
  }

  return (
    <main
      className={`app-shell ${screen === 'game' ? 'game-mode' : 'home-mode'}`}
      onPointerDown={screen === 'home' ? () => startAudio(false) : undefined}
      onKeyDown={screen === 'home' ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') startAudio(false)
      } : undefined}
    >
      <div className="gingham" aria-hidden="true" />
      {screen === 'home' ? (
        <>
          <AudioWidget
            className="home-audio-widget"
            audioPanelOpen={audioPanelOpen}
            onTogglePanel={() => {
              playSound('click')
              setAudioPanelOpen((open) => !open)
            }}
            musicEnabled={musicEnabled}
            effectsEnabled={effectsEnabled}
            musicVolume={musicVolume}
            effectsVolume={effectsVolume}
            onToggleMusic={toggleMusic}
            onToggleEffects={toggleEffects}
            onToggleAllAudio={toggleAllAudio}
            onMusicVolumeChange={changeMusicVolume}
            onEffectsVolumeChange={changeEffectsVolume}
          />
          <div className="floating-cards" aria-hidden="true">
            <div className="floating-memory-card floating-card-one">
              <img className="floating-card-illustration" src={strawberryIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">♡</span>
            </div>
            <div className="floating-memory-card floating-card-two">
              <img className="floating-card-illustration" src={cookieIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">✿</span>
            </div>
            <div className="floating-memory-card floating-card-three">
              <img className="floating-card-illustration" src={cookieIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">♡</span>
            </div>
            <div className="floating-memory-card floating-card-four">
              <img className="floating-card-illustration" src={cupcakeIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">✦</span>
            </div>
            <div className="floating-memory-card floating-card-five">
              <img className="floating-card-illustration" src={cupcakeIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">♡</span>
            </div>
            <div className="floating-memory-card floating-card-six">
              <img className="floating-card-illustration" src={cookieIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">✿</span>
            </div>
            <div className="floating-memory-card floating-card-seven">
              <img className="floating-card-illustration" src={strawberryIllustration} alt="" draggable="false" />
              <span className="floating-card-mark">♡</span>
            </div>
            <div className="floating-memory-card floating-card-eight">
              <img className="floating-card-illustration" src={playDonut} alt="" draggable="false" />
              <span className="floating-card-mark">✦</span>
            </div>
          </div>
          <section
            className="home-screen"
            aria-label="Tela inicial"
            style={{ '--home-scale': homeScale }}
          >
          <span className="home-sparkle home-sparkle-one" aria-hidden="true">✦</span>
          <span className="home-sparkle home-sparkle-two" aria-hidden="true">✧</span>
          <span className="home-sparkle home-sparkle-three" aria-hidden="true">✿</span>
          <div className="home-content">
            <h1 className="game-title" aria-label="Doce Memória">
              <span className="title-doce" aria-hidden="true">
                <span>D</span><span>O</span><span>C</span><span>E</span>
              </span>
              <span className="title-memoria" aria-hidden="true">
                <span>M</span><span>E</span><span>M</span><span>Ó</span><span>R</span><span>I</span><span>A</span>
              </span>
            </h1>
            <div className="play-stage">
              <motion.span
                className="play-shadow"
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? { scaleX: 1, opacity: 0.2 }
                    : { scaleX: [1, 0.78, 1], opacity: [0.24, 0.12, 0.24] }
                }
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.button
                type="button"
                className="play-dessert"
                onClick={handlePlayClick}
                onHoverStart={() => {
                  playHoverSound()
                  setPlayHovered(true)
                }}
                onHoverEnd={() => setPlayHovered(false)}
                onFocus={() => setPlayHovered(true)}
                onBlur={() => setPlayHovered(false)}
                aria-label="PLAY"
                aria-busy={playStarting}
                disabled={playStarting}
                initial={{ opacity: 0, y: 14, scale: 0.96, rotate: -2 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                    : { opacity: 1, y: [0, -7, 0], scale: 1, rotate: [-0.8, 0.8, -0.8] }
                }
                transition={{
                  opacity: { duration: 0.4, delay: 0.2 },
                  y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                  scale: { type: 'spring', stiffness: 170, damping: 16 },
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -10, scale: 1.045, rotate: -1.5, transition: { type: 'spring', stiffness: 260, damping: 18 } }
                }
                whileTap={
                  prefersReducedMotion
                    ? { scale: 0.97 }
                    : { scale: 0.91, rotate: 1.5, transition: { type: 'spring', stiffness: 380, damping: 22 } }
                }
              >
                <AnimatePresence initial={false} mode="sync">
                  <motion.img
                    key={playHovered || playStarting ? 'bitten-donut' : 'whole-donut'}
                    className="play-donut-art"
                    src={playHovered || playStarting ? playDonutBitten : playDonut}
                    alt=""
                    draggable="false"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                  />
                </AnimatePresence>
                <span className="play-symbol" aria-hidden="true">▶</span>
                <AnimatePresence>
                  {showPlayEffects && (
                    <>
                      <motion.span
                        key="play-sparkles"
                        className="play-sparkles"
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                      >
                        <DotLottieReact
                          data={JSON.stringify(sugarSparkles)}
                          autoplay
                          loop
                          style={{ width: '100%', height: '100%' }}
                        />
                      </motion.span>
                    </>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
            <span className="play-hint">TOQUE PARA JOGAR</span>
          </div>
          <Footer />
          </section>
        </>
      ) : (
        <section className="game-screen" aria-label="Jogo da memória">
          <header className="game-header">
            <div className="brand-lockup">
              <div className="brand-mark" aria-hidden="true"><img src={strawberryIllustration} alt="" /></div>
              <div>
                <p className="brand-overline">meu jardim de adesivos</p>
                <h1>Doce Memória<span className="brand-heart">♡</span></h1>
              </div>
            </div>
            <AudioWidget
              audioPanelOpen={audioPanelOpen}
              onTogglePanel={() => {
                playSound('click')
                setAudioPanelOpen((open) => !open)
              }}
              musicEnabled={musicEnabled}
              effectsEnabled={effectsEnabled}
              musicVolume={musicVolume}
              effectsVolume={effectsVolume}
              onToggleMusic={toggleMusic}
              onToggleEffects={toggleEffects}
              onToggleAllAudio={toggleAllAudio}
              onMusicVolumeChange={changeMusicVolume}
              onEffectsVolumeChange={changeEffectsVolume}
            />
            <div className="stats">
              <div className="stat-pill level-stat"><span className="stat-icon">✿</span><span><small>FASE</small><strong>{String(level).padStart(2, '0')}</strong></span></div>
              <div className="stat-pill time-stat"><span className="stat-icon">◷</span><span><small>TEMPO</small><strong>{formatTime(elapsed)}</strong></span></div>
              <div className="stat-pill score-stat"><span className="stat-icon">♡</span><span><small>PONTOS</small><strong>{score}</strong></span></div>
            </div>
          </header>

          <div className="game-heading">
            <div>
              <p className="eyebrow">colecione carinho</p>
              <h2>Encontre os pares!</h2>
            </div>
            <div className="pair-counter" aria-live="polite">
              <span className="counter-heart">♥</span>
              <span><strong>{String(foundPairs).padStart(2, '0')}</strong><i> / {String(pairCount).padStart(2, '0')} pares</i></span>
            </div>
          </div>

          <div className="game-layout">
            <section className={`board-wrap ${celebrating ? 'celebrating' : ''}`} aria-label="Tabuleiro de cartas">
              <div className="board-topline"><span>✧ ✿ ✧</span><span className="board-note">cartinhas surpresa</span><span>✧ ✿ ✧</span></div>
              <div className="memory-board" aria-busy={isShuffling} style={{ '--columns': columns }}>
                {deck.map((card, index) => (
                  <Card
                    key={card.id}
                    card={card}
                    isFlipped={flipped.includes(card.id)}
                    isMatched={matched.includes(card.id)}
                    isShining={flipped.includes(card.id) || matched.includes(card.id)}
                    isShuffling={isShuffling}
                    shuffleIndex={shuffleOffsets[card.id] ?? index}
                    onClick={() => revealCard(card)}
                  />
                ))}
              </div>
              <div className="board-bottomline"><span>feito com</span><span className="tiny-heart">♥</span><span>e um pouquinho de magia</span></div>
              {message && <div className="game-toast" role="status">{message}</div>}
              {celebrating && <div className="celebration" aria-live="polite"><span>✨</span><strong>Você conseguiu!</strong><span>♡</span></div>}
            </section>

            <aside className="control-panel">
              <div className="panel-sticker" aria-hidden="true">🎀</div>
              <p className="panel-kicker">um novo jeitinho</p>
              <h2>de tentar!</h2>
              <p className="panel-copy">Sem pressa, escolha uma cartinha e descubra o que tem do outro lado.</p>
              <div className="panel-divider"><span>♡</span><i /></div>
              <button type="button" className="control-button restart-button" onClick={resetLevel}>
                <span className="control-icon">↻</span>
                <span><strong>Reiniciar fase</strong><small>começar de novo</small></span>
              </button>
              <button type="button" className="control-button shuffle-button" onClick={shuffleCards} disabled={isShuffling}>
                <span className="control-icon">⤨</span>
                <span><strong>Embaralhar cartas</strong><small>mudar a ordem</small></span>
              </button>
              <div className="panel-tip"><span>✦</span> Cada par vale 20 pontinhos!</div>
            </aside>
          </div>
          {completed && (
            <div className="completion-overlay" role="dialog" aria-modal="true" aria-labelledby="completion-title">
              <section className="completion-card">
                <span className="completion-sticker" aria-hidden="true">🍓</span>
                <p className="eyebrow">jardim completo</p>
                <h2 id="completion-title">Você conseguiu!</h2>
                <p>Todos os pares foram encontrados. Que memória fofinha! ✨</p>
                <div className="completion-stats" aria-label={`Tempo ${formatTime(completionStats.time)}; pontuação ${completionStats.score}`}>
                  <div><span>⏱</span><small>TEMPO</small><strong>{formatTime(completionStats.time)}</strong></div>
                  <div><span>♡</span><small>PONTOS</small><strong>{completionStats.score}</strong></div>
                </div>
                <div className="completion-actions">
                  <button type="button" className="completion-button" onClick={() => { setCompleted(false); setScreen('home') }}>
                    <span aria-hidden="true">⌂</span><strong>Sair</strong>
                  </button>
                  <button type="button" className="completion-button primary" onClick={() => beginGame(true)}>
                    <span aria-hidden="true">↻</span><strong>Jogar de novo</strong>
                  </button>
                </div>
              </section>
            </div>
          )}
          {lost && !completed && (
            <div className="completion-overlay" role="dialog" aria-modal="true" aria-labelledby="lost-title">
              <section className="completion-card">
                <span className="completion-sticker" aria-hidden="true">🌱</span>
                <p className="eyebrow">fim de jogo</p>
                <h2 id="lost-title">Você perdeu</h2>
                <p>Infelizmente você não conseguiu completar o seu jardim a tempo. Boa sorte da próxima vez!</p>
                <div className="completion-actions">
                  <button type="button" className="completion-button" onClick={() => { setLost(false); setScreen('home') }}>
                    <span aria-hidden="true">⌂</span><strong>Sair do jogo</strong>
                  </button>
                  <button type="button" className="completion-button primary" onClick={() => beginGame(true)}>
                    <span aria-hidden="true">↻</span><strong>Reiniciar jogo</strong>
                  </button>
                </div>
              </section>
            </div>
          )}
          <Footer />
        </section>
      )}
    </main>
  )
}

export default App
