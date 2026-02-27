import React from 'react';

export const LogoIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Top Cassette */}
    <rect x="4" y="4" width="24" height="4" rx="1" fill="currentColor" />
    {/* Shade Fabric */}
    <rect x="6" y="8" width="20" height="12" fill="currentColor" fillOpacity="0.8" />
    {/* Bottom Hem Bar */}
    <rect x="5" y="20" width="22" height="2" rx="0.5" fill="currentColor" />
    {/* Pull Cord/Ring */}
    <path d="M16 22v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="16" cy="27" r="1.5" fill="currentColor" />
  </svg>
);

export const InsideMountIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Window Frame */}
    <rect x="10" y="10" width="80" height="80" stroke="currentColor" strokeWidth="4" />
    <rect x="15" y="15" width="70" height="70" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    {/* Shade Inside */}
    <rect x="15" y="15" width="70" height="30" fill="currentColor" opacity="0.8" />
    <path d="M15 45 L85 45" stroke="currentColor" strokeWidth="2" />
    <circle cx="50" cy="45" r="3" fill="currentColor" />
    {/* Measurement Arrows */}
    <path d="M15 55 L85 55" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M15 52 L15 58 M85 52 L85 58" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const OutsideMountIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Window Frame */}
    <rect x="20" y="20" width="60" height="60" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    <rect x="25" y="25" width="50" height="50" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    {/* Shade Outside (overlapping) */}
    <rect x="10" y="10" width="80" height="40" fill="currentColor" opacity="0.8" />
    <path d="M10 50 L90 50" stroke="currentColor" strokeWidth="2" />
    <circle cx="50" cy="50" r="3" fill="currentColor" />
    {/* Measurement Arrows */}
    <path d="M10 60 L90 60" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M10 57 L10 63 M90 57 L90 63" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const InstallIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Bracket */}
    <path d="M30 20 L70 20 L70 30 L30 30 Z" stroke="currentColor" strokeWidth="2" />
    <path d="M30 30 L30 40 L40 40" stroke="currentColor" strokeWidth="2" />
    <circle cx="50" cy="25" r="2" fill="currentColor" />
    {/* Shade Cassette */}
    <rect x="20" y="50" width="60" height="30" stroke="currentColor" strokeWidth="2" />
    {/* Arrow */}
    <path d="M50 45 L50 35 M45 40 L50 35 L55 40" stroke="currentColor" strokeWidth="2" />
  </svg>
);
