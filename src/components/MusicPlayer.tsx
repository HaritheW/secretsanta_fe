import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { SettledSnow } from '@/components/SettledSnow'

const TRACK_SRC = '/music/christmas.mp3'
const DEFAULT_VOLUME = 0.35

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(DEFAULT_VOLUME)
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    const audio = new Audio(TRACK_SRC)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = DEFAULT_VOLUME
    audioRef.current = audio

    const onError = () => {
      setAvailable(false)
      setPlaying(false)
    }
    const onPlaying = () => setPlaying(true)
    const onPause = () => setPlaying(false)

    audio.addEventListener('error', onError)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.pause()
      audio.removeEventListener('error', onError)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('pause', onPause)
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = muted ? 0 : volume
  }, [volume, muted])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio || !available) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      await audio.play()
    } catch {
      setPlaying(false)
    }
  }

  if (!available) return null

  return (
    <div className="relative flex items-center gap-2 overflow-visible rounded-full border border-gold/25 bg-night/55 px-3 py-1.5 backdrop-blur">
      <SettledSnow compact />
      <button
        type="button"
        onClick={togglePlay}
        className="relative z-10 text-cream hover:text-gold-soft"
        aria-label={playing ? 'Pause music' : 'Play music'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>

      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        className="relative z-10 text-cream hover:text-gold-soft"
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => {
          const next = Number(e.target.value)
          setVolume(next)
          if (next > 0 && muted) setMuted(false)
        }}
        className="relative z-10 w-16 accent-[var(--color-gold)]"
        aria-label="Volume"
      />
    </div>
  )
}
