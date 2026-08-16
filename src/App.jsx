import { useState } from 'react'
import RoastMyProject from './components/RoastMyProject'
import RoastBattle from './components/RoastBattle'

function App() {
  const [mode, setMode] = useState('roast') // 'roast' or 'battle'

  return (
    <div className="relative">
      {/* Mode Toggle with glassmorphism and 3D */}
      <div className="fixed top-6 right-6 z-50 glass rounded-2xl p-1.5 flex gap-2 shadow-3d card-3d">
        <button
          onClick={() => setMode('roast')}
          className={`relative px-6 py-3 rounded-xl text-xs font-black tracking-wider transition-all duration-300 overflow-hidden ${
            mode === 'roast'
              ? 'bg-gradient-to-r from-neon-orange to-neon-pink text-white shadow-neon-pink'
              : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
          }`}
        >
          {mode === 'roast' && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
          )}
          <span className="relative z-10 flex items-center gap-2">
            <span className="text-base" style={{ WebkitTextFillColor: 'initial' }}>🔥</span>
            ROAST
          </span>
        </button>
        <button
          onClick={() => setMode('battle')}
          className={`relative px-6 py-3 rounded-xl text-xs font-black tracking-wider transition-all duration-300 overflow-hidden ${
            mode === 'battle'
              ? 'bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-neon-purple'
              : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
          }`}
        >
          {mode === 'battle' && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
          )}
          <span className="relative z-10 flex items-center gap-2">
            <span className="text-base" style={{ WebkitTextFillColor: 'initial' }}>⚔️</span>
            BATTLE
          </span>
        </button>
      </div>

      {mode === 'roast' ? <RoastMyProject /> : <RoastBattle />}
    </div>
  )
}

export default App
