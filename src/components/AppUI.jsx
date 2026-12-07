import React, { useEffect, useState, useRef } from 'react'
import { loadAudioAndBeats, getAudio } from '../utils/AudioManager'

const SCORE_MULTIPLIER = 0.2
const GAME_LOOP_FPS = 1; 
const FRAME_DELAY_MS = 1000 / GAME_LOOP_FPS;
const BASE_FONT_SIZE = 16 

function isAudioPlaying(audio) {
  if (!audio) return false
  return !audio.ended
}

export default function AppUI({ motionValue, isGameActive }) {
  const [score, setScore] = useState(0)
  const scoreRef = useRef(0)
  const audioStarted = useRef(false)
  const motionValRef = useRef(0) 

  useEffect(() => {
    motionValRef.current = motionValue
  }, [motionValue])

  useEffect(() => {
    const setup = async () => {
      if (typeof loadAudioAndBeats === 'function') {
         await loadAudioAndBeats()
      }
    }
    setup()
  }, [])

  useEffect(() => {
    let timerId = null 
    const audio = getAudio()
	if (audio) {
    // Set volume to 30% to help the SpeechController 'hear' better
    audio.volume = 0.1; 
    console.log("🔊 Background music volume lowered to 30% for better AI detection.");
  }

    const loop = () => {
      if (motionValRef.current > 0 && !audioStarted.current) {
        const activeAudio = getAudio()
        if (activeAudio) {
         // activeAudio.play().catch(e => console.log(e))
          audioStarted.current = true
        }
      }

      if (audioStarted.current && isGameActive) {
        if (motionValRef.current > 0) {
          scoreRef.current += (motionValRef.current * SCORE_MULTIPLIER)
		      const playing = isAudioPlaying(audio)
		      if (playing) {
			      setScore(Math.floor(scoreRef.current))
			    }
        }
      }
      timerId = setTimeout(loop, FRAME_DELAY_MS)
    }

    loop()
    return () => clearTimeout(timerId)
  }, [isGameActive])

  return (
    <>
      {/* Top-left: Score + Game Over */}
      <div
        className="fis-score-card"
        style={{
          border: !isGameActive ? '1px solid #ffd700' : '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ fontWeight: 'bold' }}>Score: {score}</div>
        
        {!isGameActive && (
          <div style={{ 
            color: '#ffd700', // Festive Gold
            fontWeight: '900',
            letterSpacing: '1px',
            textShadow: '0 0 8px rgba(255, 215, 0, 0.6)',
            fontSize: '14px'
          }}>
            ✨ FINISHED! ✨
          </div>
        )}
      </div>

      <div className="fis-title-card">
        <div style={{ opacity: 0.9 }}>Jump for Joy, Bloom for Spring!</div>
      </div>

      <div className="fis-source-card">
        <div>🔐 No worries, just fun!</div>
        <a href="https://github.com/funnyone7436/Flowers-In-Spring" target="_blank" rel="noreferrer" style={{ color: '#61dafb' }}>🔍 View full source</a>
      </div>
    </>
  )
}