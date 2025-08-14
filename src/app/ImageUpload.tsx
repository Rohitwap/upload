"use client"
import React, { useState, useEffect } from 'react';

const ImageUploader = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setUploadMessage('');
    
    const selectedFile = event.target.files?.[0];
    
    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Client-side validation
    if (!selectedFile.type.startsWith('image/')) {
      setError('Please select an image file (JPEG, PNG, WEBP)');
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

 const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  
  if (!file || !(file instanceof File)) {
    setError('Please select a valid file to upload');
    return;
  }

  setIsUploading(true);
  setUploadMessage('Uploading...');
  setError('');

  try {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType?.includes('application/json')) {
      data = await response.json();
    }

    if (!response.ok) {
      throw new Error(data?.message || 'Upload failed with status ' + response.status);
    }

    if (!data?.success) {
      throw new Error(data?.message || 'Upload was not successful');
    }

    setUploadMessage(`Upload successful! File: ${data.fileName}`);
    setFile(null);
    
    // Reset the form using the event target
    if (event.currentTarget) {
      (event.currentTarget as HTMLFormElement).reset();
    }

  } catch (err) {
    const error = err as Error;
    console.error('Upload error:', error);
    setError(error.message || 'An error occurred during upload');
  } finally {
    setIsUploading(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-md p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Image Uploader
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Image
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              accept="image/jpeg, image/png, image/webp"
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
              disabled={isUploading}
            />
          </div>

          {previewUrl && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Preview</h3>
              <img
                src={previewUrl}
                alt="Preview"
                className="max-w-full h-auto rounded-md border border-gray-200 max-h-64 object-contain"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!file || isUploading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md
              transition duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Uploading...
              </span>
            ) : 'Upload Image'}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {uploadMessage && !error && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-600 text-sm">{uploadMessage}</p>
              {previewUrl && (
                <a 
                  href={previewUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-blue-600 text-sm hover:underline"
                >
                  View uploaded image
                </a>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ImageUploader;