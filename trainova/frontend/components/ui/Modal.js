import React, { useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from './LoadingSpinner';

const Modal = ({
  isOpen = false,
  onClose,
  title = '',
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  className = '',
  confirmButton = null,
  cancelButton = null,
  loading = false,
  ...props
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
    full: 'max-w-full mx-4'
  };

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        {/* Overlay */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={handleOverlayClick}
        />

        {/* Modal */}
        <div 
          className={`relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full ${sizeClasses[size]} ${className}`}
          {...props}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              {title && (
                <h3 className="text-lg font-medium text-gray-900">
                  {title}
                </h3>
              )}
              {showCloseButton && (
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-6 w-6" />
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-4">
            {children}
          </div>

          {/* Footer */}
          {(confirmButton || cancelButton) && (
            <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-gray-200">
              {cancelButton && (
                <button
                  onClick={cancelButton.onClick || onClose}
                  disabled={loading}
                  className={`px-4 py-2 text-sm font-medium rounded-md border ${
                    cancelButton.variant === 'danger'
                      ? 'border-red-300 text-red-700 hover:bg-red-50'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {cancelButton.label || 'Cancel'}
                </button>
              )}
              {confirmButton && (
                <button
                  onClick={confirmButton.onClick}
                  disabled={loading}
                  className={`px-4 py-2 text-sm font-medium rounded-md ${
                    confirmButton.variant === 'danger'
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : confirmButton.variant === 'secondary'
                      ? 'bg-gray-600 text-white hover:bg-gray-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {loading ? (
                    <LoadingSpinner
                      size="xs"
                      color="white"
                      variant="inline"
                      label={confirmButton.loadingLabel || 'Loading...'}
                      showLabel={true}
                    />
                  ) : (
                    confirmButton.label
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Confirm Modal Component
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to perform this action?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  loading = false
}) => {
  const variantConfig = {
    default: {
      icon: '⚠️',
      confirmVariant: 'default'
    },
    danger: {
      icon: '🗑️',
      confirmVariant: 'danger'
    },
    warning: {
      icon: '⚠️',
      confirmVariant: 'warning'
    }
  };

  const config = variantConfig[variant];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      confirmButton={{
        label: confirmLabel,
        onClick: onConfirm,
        variant: config.confirmVariant,
        loadingLabel: 'Confirming...'
      }}
      cancelButton={{
        label: cancelLabel,
        onClick: onClose
      }}
      loading={loading}
    >
      <div className="flex items-start space-x-3">
        <div className="text-2xl">{config.icon}</div>
        <div className="text-sm text-gray-600">
          {message}
        </div>
      </div>
    </Modal>
  );
};

export default Modal;
