
import React, { useMemo } from 'react';
import { Box } from '@react-three/drei';
import { PieceSymbol, Color } from '../types';
import { COLORS } from '../constants';

interface VoxelPieceProps {
  type: PieceSymbol;
  color: Color;
}

const VoxelPiece: React.FC<VoxelPieceProps> = ({ type, color }) => {
  const materialColor = color === 'w' ? COLORS.white : COLORS.black;

  const voxels = useMemo(() => {
    const cubes: [number, number, number, number, number, number][] = []; // [x, y, z, sx, sy, sz]

    // Common Base
    cubes.push([0, 0.1, 0, 0.8, 0.2, 0.8]);

    switch (type) {
      case 'p': // Pawn
        cubes.push([0, 0.4, 0, 0.4, 0.4, 0.4]);
        cubes.push([0, 0.8, 0, 0.3, 0.3, 0.3]);
        break;
      case 'r': // Rook
        cubes.push([0, 0.5, 0, 0.6, 0.6, 0.6]);
        // Crenelations
        cubes.push([-0.2, 1.0, -0.2, 0.2, 0.2, 0.2]);
        cubes.push([0.2, 1.0, -0.2, 0.2, 0.2, 0.2]);
        cubes.push([-0.2, 1.0, 0.2, 0.2, 0.2, 0.2]);
        cubes.push([0.2, 1.0, 0.2, 0.2, 0.2, 0.2]);
        break;
      case 'n': // Knight
        cubes.push([0, 0.5, 0, 0.4, 0.6, 0.4]);
        cubes.push([0, 0.9, 0.15, 0.4, 0.3, 0.6]); // Head
        cubes.push([0.1, 1.1, 0.3, 0.1, 0.2, 0.1]); // Ear R
        cubes.push([-0.1, 1.1, 0.3, 0.1, 0.2, 0.1]); // Ear L
        break;
      case 'b': // Bishop
        cubes.push([0, 0.6, 0, 0.3, 0.8, 0.3]);
        cubes.push([0, 1.2, 0, 0.4, 0.2, 0.4]);
        cubes.push([0, 1.4, 0, 0.1, 0.2, 0.1]);
        break;
      case 'q': // Queen
        cubes.push([0, 0.7, 0, 0.4, 1.0, 0.4]);
        cubes.push([0, 1.3, 0, 0.6, 0.2, 0.6]); // Crown rim
        // Crown points
        cubes.push([0.2, 1.5, 0.2, 0.15, 0.2, 0.15]);
        cubes.push([-0.2, 1.5, 0.2, 0.15, 0.2, 0.15]);
        cubes.push([0.2, 1.5, -0.2, 0.15, 0.2, 0.15]);
        cubes.push([-0.2, 1.5, -0.2, 0.15, 0.2, 0.15]);
        break;
      case 'k': // King
        cubes.push([0, 0.7, 0, 0.5, 1.0, 0.5]);
        cubes.push([0, 1.3, 0, 0.7, 0.2, 0.7]);
        // Cross
        cubes.push([0, 1.6, 0, 0.15, 0.5, 0.15]);
        cubes.push([0, 1.7, 0, 0.4, 0.15, 0.15]);
        break;
    }

    return cubes;
  }, [type]);

  return (
    <group>
      {voxels.map((v, i) => (
        <Box key={i} args={[v[3], v[4], v[5]]} position={[v[0], v[1], v[2]]} castShadow receiveShadow>
          <meshStandardMaterial color={materialColor} roughness={0.3} metalness={0.2} />
        </Box>
      ))}
    </group>
  );
};

export default VoxelPiece;
