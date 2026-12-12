import React from 'react';
import { GlyphType } from '../types/curriculum';

interface NoteGlyphProps {
  type: GlyphType;
  className?: string;
}

export const NoteGlyph: React.FC<NoteGlyphProps> = ({ type, className = 'w-12 h-12' }) => {
  switch (type) {
    case 'whole-note':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse
            cx="32"
            cy="34"
            rx="13"
            ry="9"
            stroke="currentColor"
            strokeWidth="4.2"
          />
          <ellipse
            cx="32"
            cy="34"
            rx="5.5"
            ry="5"
            transform="rotate(-22 32 34)"
            fill="currentColor"
            fillOpacity="0.1"
          />
        </svg>
      );

    case 'dotted-half-note':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse
            cx="24"
            cy="44"
            rx="9.5"
            ry="6.8"
            transform="rotate(-20 24 44)"
            stroke="currentColor"
            strokeWidth="3.6"
          />
          <line x1="32.5" y1="42" x2="32.5" y2="12" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="43" cy="44" r="3.6" fill="currentColor" />
        </svg>
      );

    case 'half-note':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse
            cx="26"
            cy="44"
            rx="9.5"
            ry="6.8"
            transform="rotate(-20 26 44)"
            stroke="currentColor"
            strokeWidth="3.6"
          />
          <line x1="34.5" y1="42" x2="34.5" y2="12" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'quarter-note':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse
            cx="26"
            cy="44"
            rx="9.5"
            ry="6.8"
            transform="rotate(-20 26 44)"
            fill="currentColor"
          />
          <line x1="34" y1="42" x2="34" y2="12" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'eighth-note':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse
            cx="23"
            cy="45"
            rx="9"
            ry="6.5"
            transform="rotate(-20 23 45)"
            fill="currentColor"
          />
          <line x1="30.5" y1="43" x2="30.5" y2="12" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M30.5 13C38 15 44 21 42 30"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'eighth-pair':
      return (
        <svg viewBox="0 0 72 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="18" cy="46" rx="8" ry="5.8" transform="rotate(-20 18 46)" fill="currentColor" />
          <ellipse cx="47" cy="46" rx="8" ry="5.8" transform="rotate(-20 47 46)" fill="currentColor" />
          <line x1="25" y1="44" x2="25" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="44" x2="54" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 14H55.5V20.5H24V14Z" fill="currentColor" />
        </svg>
      );

    case 'sixteenth-quad':
      return (
        <svg viewBox="0 0 88 64" className={className} fill="none" aria-hidden="true">
          {[14, 34, 54, 74].map((x) => (
            <React.Fragment key={x}>
              <ellipse cx={x - 4} cy="47" rx="6.2" ry="4.6" transform={`rotate(-20 ${x - 4} 47)`} fill="currentColor" />
              <line x1={x + 1.5} y1="45" x2={x + 1.5} y2="14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </React.Fragment>
          ))}
          <rect x="14.5" y="13" width="62" height="5" fill="currentColor" rx="1" />
          <rect x="14.5" y="21" width="62" height="4.5" fill="currentColor" rx="1" />
        </svg>
      );

    case 'whole-rest':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <line x1="12" y1="26" x2="52" y2="26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="23" y="26" width="18" height="9" fill="currentColor" rx="1" />
        </svg>
      );

    case 'half-rest':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <line x1="12" y1="36" x2="52" y2="36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="23" y="27" width="18" height="9" fill="currentColor" rx="1" />
        </svg>
      );

    case 'quarter-rest':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M27 14L36 24L27 33L36 41C31 42 27 46 31 51"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'eighth-rest':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="26" cy="24" r="4.5" fill="currentColor" />
          <path
            d="M28 26C33 26 37 23 39 20L30 48"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'meter-2-4':
    case 'meter-3-4':
    case 'meter-4-4':
    case 'meter-6-8': {
      const [, top, bottom] = type.split('-');
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <line x1="10" y1="16" x2="54" y2="16" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="10" y1="24" x2="54" y2="24" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="10" y1="32" x2="54" y2="32" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="10" y1="40" x2="54" y2="40" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="10" y1="48" x2="54" y2="48" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          <text
            x="32"
            y="29"
            textAnchor="middle"
            fill="currentColor"
            fontSize="21"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {top}
          </text>
          <text
            x="32"
            y="49"
            textAnchor="middle"
            fill="currentColor"
            fontSize="21"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {bottom}
          </text>
        </svg>
      );
    }

    default:
      return null;
  }
};
