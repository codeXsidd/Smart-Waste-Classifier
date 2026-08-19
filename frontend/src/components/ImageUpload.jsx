import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';

export default function ImageUpload({ onImageSelect }) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      onImageSelect(file, reader.result);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (e) => {
    e.stopPropagation();
    setPreview(null);
    onImageSelect(null, null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div 
      className={`relative w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-colors cursor-pointer overflow-hidden ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => !preview && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        onChange={handleChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <img src={preview} alt="Preview" className="max-h-full max-w-full object-contain rounded" />
          <button 
            onClick={clearImage}
            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <>
          <Upload className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-gray-700 font-medium text-center">Drag and drop your image here</p>
          <p className="text-gray-500 text-sm mt-1">or click to browse</p>
          <p className="text-xs text-gray-400 mt-4">Supports JPG, PNG, WEBP up to 10MB</p>
        </>
      )}
    </div>
  );
}
