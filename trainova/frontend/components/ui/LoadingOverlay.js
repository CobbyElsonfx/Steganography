import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const LoadingOverlay = ({
  isVisible = false,
  message = 'Loading...',
  size = 'lg',
  color = 'primary',
  className = '',
  children,
  ...props
}) => {
  if (!isVisible) {
    return children || null;
  }

  return (
    <div className="relative" {...props}>
      {/* Content */}
      {children && (
        <div className={className}>
          {children}
        </div>
      )}
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-white bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 flex items-center justify-center z-10">
        <div className="text-center">
          <LoadingSpinner
            size={size}
            color={color}
            label={message}
            showLabel={true}
          />
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
