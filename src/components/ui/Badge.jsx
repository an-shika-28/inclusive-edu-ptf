import React from 'react';

export default function Badge({
  children,
  variant = 'yale',
  className = '',
  icon: Icon
}) {
  const variants = {
    yale: 'bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/25',
    steel: 'bg-[#8DA9C4]/25 text-[#1E3A54] border border-[#8DA9C4]/50',
    goldenrod: 'bg-[#FDF3D7] text-[#7D5300] border border-[#E0A11B]/50',
    coffee: 'bg-[#2B1D16]/10 text-[#2B1D16] border border-[#2B1D16]/25',
    grey: 'bg-[#B5B8BF]/25 text-[#3B3F47] border border-[#B5B8BF]/60',
    /* Legacy aliases mapped cleanly */
    sage: 'bg-[#8DA9C4]/25 text-[#0D3B66] border border-[#8DA9C4]/50',
    almond: 'bg-[#FDF3D7] text-[#7D5300] border border-[#E0A11B]/50',
    slate: 'bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/25',
    olive: 'bg-[#B5B8BF]/25 text-[#2B1D16] border border-[#B5B8BF]/60'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
        variants[variant] || variants.yale
      } ${className}`}
    >
      {Icon && <Icon size={13} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
