'use client';

import * as React from 'react';
import { FileText, Image, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const ImgFileComponent = React.forwardRef(({ 
  className, 
  value, 
  onChange, 
  accept = 'image/*,.pdf,.doc,.docx,.txt,.xlsx,.xls',
  placeholder = "Upload File",
  disabled = false,
  ...props 
}, ref) => {
  const [preview, setPreview] = React.useState('');
  const [fileType, setFileType] = React.useState(''); // 'image' or 'document'
  const [fileName, setFileName] = React.useState('');

  // Parse initial value
  React.useEffect(() => {
    if (value) {
      if (value instanceof File) {
        handleFilePreview(value);
      } else if (typeof value === 'string') {
        // Handle string URLs (for existing files)
        setPreview(value);
        setFileName(value.split('/').pop() || 'File');
        setFileType(value.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? 'image' : 'document');
      }
    } else {
      setPreview('');
      setFileType('');
      setFileName('');
    }
  }, [value]);

  const handleFilePreview = (file) => {
    setFileName(file.name);
    
    // Determine file type
    const isImage = file.type.startsWith('image/');
    setFileType(isImage ? 'image' : 'document');

    if (isImage) {
      // Create preview for images
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For documents, just store the file info
      setPreview('');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFilePreview(file);
      onChange(file);
    }
  };

  const handleImageAction = (action) => {
    if (action === 'remove') {
      setPreview('');
      setFileType('');
      setFileName('');
      onChange(null);
    } else if (action === 'change') {
      // Open file dialog programmatically
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept;
      input.onchange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
          handleFilePreview(file);
          onChange(file);
        }
      };
      input.click();
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={cn('flex flex-col items-center gap-4', className)} ref={ref} {...props}>
      {(preview || value) ? (
        <div className="flex flex-col gap-2 items-center">
          {fileType === 'image' ? (
            <img
              src={preview}
              alt="File Preview"
              className="w-32 h-32 object-cover rounded-lg"
            />
          ) : (
            <div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
              <FileText className="w-12 h-12 text-gray-400" />
            </div>
          )}
          
          {/* File Info */}
          <div className="text-center">
            <p className="text-sm font-medium text-gray-900 truncate max-w-32">
              {fileName}
            </p>
            {value instanceof File && (
              <p className="text-xs text-gray-500">
                {formatFileSize(value.size)}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleImageAction('change')}
              disabled={disabled}
            >
              Change
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => handleImageAction('remove')}
              disabled={disabled}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => handleImageAction('change')}
          disabled={disabled}
          className="flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {placeholder}
        </Button>
      )}
    </div>
  );
});

ImgFileComponent.displayName = 'ImgFile';

export { ImgFileComponent as ImgFile }; 