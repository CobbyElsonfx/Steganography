import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const FullScreenLoader = ({
  message = 'Loading...',
  size = 'lg',
  color = 'primary',
  className = '',
  ...props
}) => {
  return (
    <div 
      className={`min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 ${className}`}
      {...props}
    >
      <div className="text-center">
        <LoadingSpinner
          size={size}
          color={color}
          label={message}
          showLabel={true}
        />
      </div>
    </div>
  );
};

export default FullScreenLoader;
