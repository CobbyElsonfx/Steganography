import React from 'react';

const SkeletonLoader = ({
  variant = 'text',
  width = '100%',
  height = '1rem',
  className = '',
  lines = 1,
  ...props
}) => {
  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-gray-700 rounded';
  
  const variantClasses = {
    text: 'h-4',
    title: 'h-6',
    subtitle: 'h-5',
    avatar: 'rounded-full',
    card: 'h-32',
    button: 'h-10 w-24',
    image: 'h-48',
    custom: ''
  };

  const skeletonClasses = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${className}
  `.trim();

  if (lines > 1) {
    return (
      <div className="space-y-2" {...props}>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={skeletonClasses}
            style={{
              width: index === lines - 1 ? '75%' : width,
              height: height
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={skeletonClasses}
      style={{ width, height }}
      {...props}
    />
  );
};

// Predefined skeleton components
export const SkeletonCard = ({ className = '', ...props }) => (
  <div className={`p-4 border border-gray-200 dark:border-gray-700 rounded-lg ${className}`} {...props}>
    <SkeletonLoader variant="title" className="mb-2" />
    <SkeletonLoader variant="text" lines={3} className="mb-4" />
    <SkeletonLoader variant="button" />
  </div>
);

export const SkeletonTable = ({ rows = 5, columns = 4, className = '', ...props }) => (
  <div className={`space-y-3 ${className}`} {...props}>
    {Array.from({ length: rows }, (_, rowIndex) => (
      <div key={rowIndex} className="flex space-x-4">
        {Array.from({ length: columns }, (_, colIndex) => (
          <SkeletonLoader
            key={colIndex}
            variant="text"
            width={colIndex === 0 ? '20%' : '15%'}
            className="flex-1"
          />
        ))}
      </div>
    ))}
  </div>
);

export const SkeletonProfile = ({ className = '', ...props }) => (
  <div className={`flex items-center space-x-4 ${className}`} {...props}>
    <SkeletonLoader variant="avatar" width="3rem" height="3rem" />
    <div className="space-y-2 flex-1">
      <SkeletonLoader variant="title" width="40%" />
      <SkeletonLoader variant="text" width="60%" />
    </div>
  </div>
);

export default SkeletonLoader;
