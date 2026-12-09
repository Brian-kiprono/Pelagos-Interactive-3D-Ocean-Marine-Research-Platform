import React from 'react';
import type { AnimalModelType } from '@/src/types/ocean';

interface SpeciesIllustrationProps {
  modelType: AnimalModelType;
  primaryColor: string;
  accentColor: string;
  label: string;
}

/**
 * Clean scientific anatomical silhouette vector for 2D catalog cards and WebGL fallbacks.
 */
export const SpeciesIllustration: React.FC<SpeciesIllustrationProps> = ({
  modelType,
  primaryColor,
  accentColor,
  label,
}) => {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B192C] via-[#081220] to-[#050B14]"
      role="img"
      aria-label={`${label} scientific silhouette illustration`}
    >
      <svg
        viewBox="0 0 240 120"
        className="h-24 w-48 opacity-90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="16" y1="104" x2="224" y2="104" stroke="#1E3A5F" strokeWidth="1" />
        <line x1="16" y1="16" x2="224" y2="16" stroke="#1E3A5F" strokeWidth="0.6" strokeDasharray="3 4" />
        {modelType === 'shark' && (
          <path
            d="M36 62 C55 44, 98 38, 134 45 L146 22 L156 46 C178 51, 194 56, 204 60 C192 67, 174 72, 152 74 L132 90 L134 74 C98 76, 62 72, 36 62 Z M36 62 L18 42 L24 62 L16 82 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
        {modelType === 'manta-ray' && (
          <path
            d="M120 26 C144 46, 186 52, 210 60 C184 68, 148 74, 126 88 L120 110 L114 88 C92 74, 56 68, 30 60 C54 52, 96 46, 120 26 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
        {modelType === 'jellyfish' && (
          <g>
            <path
              d="M78 58 C78 30, 162 30, 162 58 C140 62, 100 62, 78 58 Z"
              fill={primaryColor}
              fillOpacity="0.65"
              stroke={accentColor}
              strokeWidth="1.6"
            />
            <path
              d="M95 60 Q90 80 98 98 M112 61 Q116 82 108 100 M128 61 Q124 84 132 100 M145 60 Q150 80 142 98"
              stroke={accentColor}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        )}
        {modelType === 'sea-turtle' && (
          <g>
            <ellipse cx="120" cy="60" rx="44" ry="26" fill={primaryColor} stroke={accentColor} strokeWidth="1.6" />
            <circle cx="174" cy="58" r="10" fill={accentColor} />
            <path d="M132 36 C150 18, 166 22, 152 44" fill={accentColor} />
            <path d="M132 84 C150 102, 166 98, 152 76" fill={accentColor} />
          </g>
        )}
        {modelType === 'whale' && (
          <path
            d="M34 62 C52 38, 120 34, 178 48 C196 52, 206 58, 206 64 C188 74, 128 80, 70 72 L46 88 L56 70 L22 50 L30 62 L20 74 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
        {modelType === 'anglerfish' && (
          <g>
            <circle cx="112" cy="64" r="32" fill={primaryColor} stroke={accentColor} strokeWidth="1.5" />
            <path d="M116 32 C122 14, 152 14, 162 34" stroke={accentColor} strokeWidth="1.6" />
            <circle cx="164" cy="36" r="5" fill="#38BDF8" />
            <path d="M80 64 L54 48 L58 78 Z" fill={primaryColor} stroke={accentColor} strokeWidth="1.2" />
          </g>
        )}
        {modelType === 'reef-fish' && (
          <path
            d="M64 60 C82 36, 134 36, 158 60 C134 84, 82 84, 64 60 Z M64 60 L38 42 L44 60 L38 78 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};
