
import React, { useState } from 'react';
import type { ImageState } from './types';
import { generateTryOnImage } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import Spinner from './components/Spinner';
import { SparklesIcon, ImageIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [sareeImage, setSareeImage] = useState<ImageState>(null);
  const [personImage, setPersonImage] = useState<ImageState>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (
    file: File,
    setter: React.Dispatch<React.SetStateAction<ImageState>>
  ) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setter({ file, previewUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleTryOn = async () => {
    if (!sareeImage || !personImage) {
      setError('Please upload both a saree image and a photo of yourself.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateTryOnImage(sareeImage.file, personImage.file);
      setGeneratedImage(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unknown error occurred.'
      );
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setSareeImage(null);
    setPersonImage(null);
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
  }

  return (
    <div className="min-h-screen bg-pink-50 text-gray-800 font-sans">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="text-center mb-10">
          <div className="inline-flex items-center">
            
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              Sona Sarees
            </h1>
          </div>
          <p className="mt-3 text-lg text-gray-600 max-w-2xl mx-auto">
            Virtually try on any saree in seconds. Upload an image of the saree and one of yourself to see the magic.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="bg-white p-8 rounded-2xl shadow-lg space-y-8">
            <ImageUploader
              title="1. Upload Saree Image"
              description="Select a clear picture of the saree."
              imageState={sareeImage}
              onImageSelect={(file) => handleImageSelect(file, setSareeImage)}
            />
            <ImageUploader
              title="2. Upload Your Photo"
              description="For best results, use a full-body photo."
              imageState={personImage}
              onImageSelect={(file) => handleImageSelect(file, setPersonImage)}
            />
            <div className="flex flex-col sm:flex-row gap-4">
               <button
                  onClick={handleTryOn}
                  disabled={!sareeImage || !personImage || isLoading}
                  className="w-full flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  {isLoading ? 'Generating...' : 'Virtual Try-On'}
                </button>
                <button
                  onClick={handleReset}
                  className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    Reset
                </button>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg aspect-square flex flex-col items-center justify-center sticky top-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 self-start">Your AI-Powered Result</h2>
            <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                {isLoading && (
                    <div className="flex flex-col items-center text-center">
                        <Spinner />
                        <p className="mt-4 text-gray-600 font-medium">Creating your new look...</p>
                        <p className="text-sm text-gray-500">This may take a moment.</p>
                    </div>
                )}
                {error && (
                    <div className="text-center text-red-600 p-4 bg-red-50 rounded-md">
                        <p className="font-bold">Oops! Something went wrong.</p>
                        <p className="text-sm">{error}</p>
                    </div>
                )}
                {!isLoading && !error && generatedImage && (
                    <img src={generatedImage} alt="Virtual try-on result" className="object-contain max-w-full max-h-full rounded-lg" />
                )}
                {!isLoading && !error && !generatedImage && (
                    <div className="text-center text-gray-500">
                      <ImageIcon className="w-20 h-20 mx-auto text-gray-300" />
                      <p className="mt-4 font-medium">Your virtual try-on will appear here</p>
                    </div>
                )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
