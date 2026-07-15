import React from 'react';

const VARIANTS = {
  primary: 'bg-gold-500 text-ops-black hover:bg-gold-400 active:bg-gold-600 shadow-gold',
  secondary: 'bg-olive-700 text-white hover:bg-olive-600 active:bg-olive-800 border border-ops-border',
  ghost: 'bg-transparent text-white/80 hover:bg-white/5 border border-ops-border',
  danger: 'bg-red-900/60 text-red-100 hover:bg-red-900 border border-red-800'
};

export default function Button({
  children,
  onClick,
  variant = 'primary',
  icon: Icon,
  className = '',
  type = 'button',
  disabled = false,
  fullWidth = false,
  size = 'md'
}) {
  const sizeClasses = size === 'lg' ? 'py-4 text-base' : size === 'sm' ? 'py-2 text-xs' : 'py-3 text-sm';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`stencil flex items-center justify-center gap-2 rounded-xl font-medium tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${sizeClasses} ${
        fullWidth ? 'w-full' : 'px-5'
      } ${VARIANTS[variant]} ${className}`}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
}
