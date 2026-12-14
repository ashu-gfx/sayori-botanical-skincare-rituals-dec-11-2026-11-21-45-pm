import React from 'react';

interface SayoriWordmarkProps {
  className?: string;
  color?: string;
}

export const SayoriWordmark: React.FC<SayoriWordmarkProps> = ({
  className = 'w-64',
  color = '#FAF7F2',
}) => {
  return (
    <span
      className={`inline-flex items-baseline select-none font-serif-brand font-medium tracking-[-0.045em] leading-[0.82] ${className}`}
      style={{ color }}
      aria-label="SAYORI"
    >
      <span>SAYO</span>
      <span className="relative inline-block">
        R
        {/* Subtle signature extended calligraphic tail beneath the I */}

      </span>
      <span>I</span>
    </span>
  );
};
