import React from 'react';

/**
 * Reusable Card component:
 * - Clean white surface with Cool Steel border (#CBD7E3)
 * - Subtle shadow and Yale Blue / Cool Steel hover emphasis
 */
export default function Card({
  children,
  className = '',
  as: Component = 'div',
  hoverEffect = false,
  ...props
}) {
  return (
    <Component
      className={`bg-white border border-[#CBD7E3] rounded-2xl p-6 shadow-sm ${
        hoverEffect
          ? 'transition-all duration-200 hover:-translate-y-1 hover:border-[#8DA9C4] hover:shadow-md'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
