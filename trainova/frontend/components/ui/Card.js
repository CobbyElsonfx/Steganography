import React from 'react';

const Card = ({ 
  children, 
  className = '', 
  variant = 'default',
  padding = 'p-6',
  shadow = 'shadow-sm',
  hover = false,
  ...props 
}) => {
  const baseClasses = 'bg-white rounded-lg border border-gray-200';
  const variantClasses = {
    default: 'bg-white',
    elevated: 'bg-white shadow-lg',
    outlined: 'bg-white border-2 border-gray-300',
    filled: 'bg-gray-50',
    danger: 'bg-red-50 border-red-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200'
  };

  const hoverClasses = hover ? 'transition-all duration-200 hover:shadow-md hover:border-gray-300' : '';

  return (
    <div 
      className={`
        ${baseClasses} 
        ${variantClasses[variant]} 
        ${padding} 
        ${shadow} 
        ${hoverClasses} 
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
