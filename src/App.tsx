import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/GameEngine';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;
    engine.start();
    setIsLoaded(true);

    return () => {
      engine.stop();
    };
  }, []);

  return (
    <div className="w-full h-screen bg-black flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block max-w-full max-h-full"
        style={{ imageRendering: 'pixelated' }}
      />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="text-white text-xl animate-pulse">Loading Spirit Labyrinth...</div>
        </div>
      )}
    </div>
  );
}

export default App;
