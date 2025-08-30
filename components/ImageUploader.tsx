
import React, { useRef } from 'react';
import type { ImageState } from '../types';
import { UploadIcon } from './IconComponents';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  imageState: ImageState;
  title: string;
  description: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelect,
  imageState,
  title,
  description,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        onImageSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };


  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <div
        className={`relative w-full h-64 border-2 border-dashed rounded-lg flex items-center justify-center text-center transition-colors duration-200 cursor-pointer
          ${
            imageState
              ? 'border-pink-300'
              : 'border-gray-300 hover:border-pink-400 bg-gray-50'
          }`}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        {imageState ? (
          <img
            src={imageState.previewUrl}
            alt="Preview"
            className="object-contain w-full h-full rounded-lg"
          />
        ) : (
          <div className="flex flex-col items-center text-gray-500">
            <UploadIcon className="w-12 h-12 mb-2" />
            <span className="font-medium">Click to upload or drag & drop</span>
            <p className="text-sm text-gray-400 mt-1">{description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
