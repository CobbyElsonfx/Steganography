import React from 'react';

const LoadingSpinner = ({
  size = 'md',
  color = 'primary',
  className = '',
  label = 'Loading...',
  showLabel = false,
  variant = 'default', // 'default', 'inline', 'minimal'
  ...props
}) => {
  const sizeClasses = {
    xs: 'h-4 w-4',
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  // Standardized color scheme - using primary as default
  const colorClasses = {
    primary: 'border-primary-600',
    'primary-light': 'border-primary-400',
    secondary: 'border-secondary-600',
    blue: 'border-blue-600',
    green: 'border-green-600',
    red: 'border-red-600',
    gray: 'border-gray-600',
    white: 'border-white'
  };

  const spinnerClasses = `
    animate-spin rounded-full border-2 border-t-transparent
    ${sizeClasses[size]}
    ${colorClasses[color]}
    ${className}
  `.trim();

  // Variant-based rendering
  if (variant === 'inline') {
    return (
      <div className="inline-flex items-center" {...props}>
        <div
          className={spinnerClasses}
          role="status"
          aria-label={label}
        >
          <span className="sr-only">{label}</span>
        </div>
        {showLabel && (
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
            {label}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div
        className={spinnerClasses}
        role="status"
        aria-label={label}
        {...props}
      >
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  // Default variant (centered with optional label below)
  return (
    <div className="flex flex-col items-center justify-center" {...props}>
      <div
        className={spinnerClasses}
        role="status"
        aria-label={label}
      >
        <span className="sr-only">{label}</span>
      </div>
      {showLabel && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          {label}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
