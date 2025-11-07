
import React from 'react';

interface BadgeProps {
  colorClasses: string;
  children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ colorClasses, children }) => {
  return (
    <span className={`px-2 py-1 text-xs font-semibold leading-tight rounded-full ${colorClasses}`}>
      {children}
    </span>
  );
};

export default Badge;
