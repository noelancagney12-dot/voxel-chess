
import React, { useState, useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, ContactShadows, Stars, Environment } from '@react-three/drei';
import { Chess, Square } from 'chess.js';
import VoxelPiece from './VoxelPiece';
import { SQUARE_SIZE, BOARD_SIZE, COLORS } from '../constants';
import { audioService } from '../services/audioService';

interface ChessSceneProps {
  onGameStateChange: (game: Chess) => void;
  game: Chess;
  disabled?: boolean;
}

const ChessScene: React.FC<ChessSceneProps> = ({ onGameStateChange, game, disabled }) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  const validMoves = useMemo(() => {
    if (!selectedSquare) return [];
    try {
      return game.moves({ square: selectedSquare as Square, verbose: true });
    } catch (e) {
      return [];
    }
  }, [selectedSquare, game]);

  const handleSquareClick = useCallback((square: string) => {
    if (disabled) return;

    if (selectedSquare === square) {
      setSelectedSquare(null);
      audioService.playCancel();
      return;
    }

    const moveAttempt = game.moves({ square: selectedSquare as Square, verbose: true }).find(m => m.to === square);

    if (moveAttempt) {
      try {
        const gameCopy = new Chess(game.fen());
        gameCopy.move({
          from: selectedSquare!,
          to: square,
          promotion: 'q'
        });
        onGameStateChange(gameCopy);
        setSelectedSquare(null);
      } catch (e) {
        console.warn("Illegal move attempted");
        audioService.playCancel();
      }
    } else {
      const piece = game.get(square as Square);
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
        audioService.playSelect();
      } else {
        if (selectedSquare) {
          setSelectedSquare(null);
          audioService.playCancel();
        }
      }
    }
  }, [selectedSquare, game, onGameStateChange, disabled]);

  const squares = [];
  const boardData = game.board();

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let f = 0; f < BOARD_SIZE; f++) {
      const fileChar = String.fromCharCode(97 + f);
      const rankNum = 8 - r;
      const squareName = `${fileChar}${rankNum}`;
      const isLight = (r + f) % 2 === 0;
      const isSelected = selectedSquare === squareName;
      const isValidMoveTarget = validMoves.some(m => m.to === squareName);
      
      let squareColor = isLight ? COLORS.boardLight : COLORS.boardDark;
      if (isSelected) squareColor = COLORS.selected;
      else if (isValidMoveTarget) squareColor = COLORS.highlight;

      const piece = boardData[r][f];

      squares.push(
        <group key={squareName} position={[(f - 3.5) * SQUARE_SIZE, 0, (r - 3.5) * SQUARE_SIZE]}>
          <mesh 
            receiveShadow 
            position={[0, 0.01, 0]}
            rotation-x={-Math.PI / 2} 
            onClick={(e) => {
              e.stopPropagation();
              handleSquareClick(squareName);
            }}
          >
            <planeGeometry args={[SQUARE_SIZE, SQUARE_SIZE]} />
            <meshStandardMaterial 
              color={squareColor} 
              polygonOffset 
              polygonOffsetFactor={-1} 
            />
          </mesh>

          <mesh position={[0, -0.06, 0]} rotation-x={-Math.PI / 2}>
             <boxGeometry args={[SQUARE_SIZE * 1.05, SQUARE_SIZE * 1.05, 0.1]} />
             <meshStandardMaterial color="#334155" />
          </mesh>

          {piece && (
            <group 
              position={[0, 0.01, 0]}
              onClick={(e) => {
                e.stopPropagation();
                handleSquareClick(squareName);
              }}
            >
              <VoxelPiece type={piece.type} color={piece.color} />
            </group>
          )}
        </group>
      );
    }
  }

  return (
    <div className={`w-full h-full relative ${disabled ? 'cursor-wait' : 'cursor-pointer'}`}>
      <Canvas 
        shadows 
        gl={{ logarithmicDepthBuffer: true, antialias: true }}
      >
        <PerspectiveCamera makeDefault position={[0, 10, 10]} fov={50} />
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          minDistance={5} 
          maxDistance={25} 
          maxPolarAngle={Math.PI / 2.1} 
        />
        
        <ambientLight intensity={0.6} />
        <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} castShadow intensity={1.5} shadow-mapSize={[2048, 2048]} />
        <pointLight position={[-10, 5, -10]} intensity={0.5} color="#60a5fa" />
        
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Environment preset="night" />

        <group>
            {squares}
            <mesh position={[0, -0.4, 0]} receiveShadow>
                <boxGeometry args={[SQUARE_SIZE * 9, 0.5, SQUARE_SIZE * 9]} />
                <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.1} />
            </mesh>
        </group>

        <ContactShadows position={[0, -0.66, 0]} opacity={0.4} scale={20} blur={2} far={10} resolution={256} color="#000000" />
      </Canvas>
    </div>
  );
};

export default ChessScene;
