import React, { useState, useRef, useCallback } from 'react';
import { CloudArrowUpIcon, XMarkIcon, DocumentIcon, PhotoIcon, VideoCameraIcon } from '@heroicons/react/24/outline';

const FileUploader = ({
  onUpload,
  onError,
  multiple = false,
  accept = '*/*',
  maxSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 5,
  className = '',
  disabled = false,
  showPreview = true,
  uploadText = 'Drop files here or click to upload',
  acceptedFileTypes = [],
  folder = 'trainova',
  ...props
}) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) {
      return <PhotoIcon className="w-8 h-8 text-blue-500" />;
    } else if (file.type.startsWith('video/')) {
      return <VideoCameraIcon className="w-8 h-8 text-purple-500" />;
    } else {
      return <DocumentIcon className="w-8 h-8 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = (file) => {
    // Check file size
    if (file.size > maxSize) {
      throw new Error(`File ${file.name} is too large. Maximum size is ${formatFileSize(maxSize)}`);
    }

    // Check file type if specified
    if (acceptedFileTypes.length > 0) {
      const isValidType = acceptedFileTypes.some(type => {
        if (type.startsWith('.')) {
          return file.name.toLowerCase().endsWith(type.toLowerCase());
        }
        return file.type === type;
      });
      
      if (!isValidType) {
        throw new Error(`File type ${file.type} is not allowed`);
      }
    }

    return true;
  };

  const handleFiles = useCallback((fileList) => {
    const newFiles = Array.from(fileList);
    
    // Check max files limit
    if (files.length + newFiles.length > maxFiles) {
      onError?.(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const validFiles = [];
    const errors = [];

    newFiles.forEach(file => {
      try {
        validateFile(file);
        validFiles.push({
          file,
          id: Math.random().toString(36).substr(2, 9),
          progress: 0,
          status: 'pending',
          url: null
        });
      } catch (error) {
        errors.push(error.message);
      }
    });

    if (errors.length > 0) {
      onError?.(errors.join(', '));
    }

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
    }
  }, [files, maxFiles, maxSize, acceptedFileTypes, onError]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleFileInput = useCallback((e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;

    setUploading(true);
    const uploadPromises = files.map(async (fileData) => {
      try {
        // Get signed upload URL from backend
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/upload/sign`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('trainova_token')}`
          },
          body: JSON.stringify({
            filename: fileData.file.name,
            contentType: fileData.file.type,
            folder: folder
          })
        });

        if (!response.ok) {
          throw new Error('Failed to get upload URL');
        }

        const { uploadUrl, publicId } = await response.json();

        // Upload to Cloudinary
        const formData = new FormData();
        formData.append('file', fileData.file);
        formData.append('public_id', publicId);
        formData.append('folder', folder);

        const uploadResponse = await fetch(uploadUrl, {
          method: 'POST',
          body: formData
        });

        if (!uploadResponse.ok) {
          throw new Error('Upload failed');
        }

        const uploadResult = await uploadResponse.json();

        // Update file status
        setFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, status: 'completed', url: uploadResult.secure_url, progress: 100 }
            : f
        ));

        return {
          ...fileData,
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id
        };

      } catch (error) {
        setFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, status: 'error', error: error.message }
            : f
        ));
        throw error;
      }
    });

    try {
      const results = await Promise.all(uploadPromises);
      const successfulUploads = results.filter(r => r.status !== 'error');
      
      if (successfulUploads.length > 0) {
        onUpload?.(successfulUploads);
      }
    } catch (error) {
      onError?.(error.message);
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={className}>
      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={handleFileInput}
        className="hidden"
        disabled={disabled || uploading}
        {...props}
      />

      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          transition-colors duration-200
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={!disabled && !uploading ? triggerFileInput : undefined}
      >
        <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
        <div className="mt-4">
          <p className="text-sm text-gray-600">{uploadText}</p>
          <p className="text-xs text-gray-500 mt-1">
            Max size: {formatFileSize(maxSize)} • Max files: {maxFiles}
          </p>
          {acceptedFileTypes.length > 0 && (
            <p className="text-xs text-gray-500">
              Accepted: {acceptedFileTypes.join(', ')}
            </p>
          )}
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((fileData) => (
            <div
              key={fileData.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                {getFileIcon(fileData.file)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {fileData.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(fileData.file.size)}
                  </p>
                  {fileData.status === 'error' && (
                    <p className="text-xs text-red-600">{fileData.error}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {fileData.status === 'uploading' && (
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${fileData.progress}%` }}
                    />
                  </div>
                )}
                {fileData.status === 'completed' && (
                  <span className="text-green-600 text-sm">✓</span>
                )}
                <button
                  onClick={() => removeFile(fileData.id)}
                  disabled={uploading}
                  className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {files.length > 0 && (
        <div className="mt-4">
          <button
            onClick={uploadFiles}
            disabled={uploading || disabled}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Uploading...' : `Upload ${files.length} file${files.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      )}

      {/* Preview */}
      {showPreview && files.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Preview</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {files.map((fileData) => (
              <div key={fileData.id} className="relative">
                {fileData.file.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(fileData.file)}
                    alt={fileData.file.name}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                    {getFileIcon(fileData.file)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
