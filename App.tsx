
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { generateThumbnail } from './services/geminiService';
import { toBase64 } from './utils/fileUtils';
import { UploadIcon } from './components/icons/UploadIcon';
import { DownloadIcon } from './components/icons/DownloadIcon';

const App: React.FC = () => {
  const [videoTitle, setVideoTitle] = useState<string>('');
  const [headshotFile, setHeadshotFile] = useState<File | null>(null);
  const [headshotPreview, setHeadshotPreview] = useState<string | null>(null);
  const [generatedThumbnail, setGeneratedThumbnail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setHeadshotFile(file);
      setHeadshotPreview(URL.createObjectURL(file));
      setGeneratedThumbnail(null); 
      setError(null);
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle || !headshotFile) {
      setError('Please provide both a video title and a headshot image.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedThumbnail(null);

    try {
      const headshotBase64 = await toBase64(headshotFile);
      const thumbnailData = await generateThumbnail(videoTitle, headshotBase64, headshotFile.type);
      setGeneratedThumbnail(`data:image/png;base64,${thumbnailData}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [videoTitle, headshotFile]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Input Section */}
          <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 border border-gray-700 backdrop-blur-sm">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">Create Your Thumbnail</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="videoTitle" className="block text-sm font-medium text-gray-300 mb-2">Video Title</label>
                <input
                  id="videoTitle"
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="e.g., My Craziest Adventure Yet!"
                  className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  required
                />
              </div>
              <div>
                <label htmlFor="headshot" className="block text-sm font-medium text-gray-300 mb-2">Your Headshot</label>
                <label
                  htmlFor="headshot"
                  className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700/70 transition duration-200"
                >
                  {headshotPreview ? (
                    <img src={headshotPreview} alt="Headshot preview" className="object-cover h-full w-full rounded-lg" />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadIcon className="w-10 h-10 mb-3 text-gray-400" />
                      <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-gray-500">PNG, JPG, or WEBP</p>
                    </div>
                  )}
                  <input id="headshot" type="file" className="hidden" accept="image/*" onChange={handleFileChange} required />
                </label>
              </div>
              <button
                type="submit"
                disabled={isLoading || !videoTitle || !headshotFile}
                className="w-full text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-5 py-3.5 text-center transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </div>
                ) : 'Generate Thumbnail'}
              </button>
            </form>
          </div>

          {/* Output Section */}
          <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 border border-gray-700 backdrop-blur-sm min-h-[400px] flex flex-col justify-center items-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-teal-500 self-start">Your AI Thumbnail</h2>
            <div className="w-full aspect-video bg-gray-700/50 rounded-lg flex items-center justify-center overflow-hidden">
              {isLoading && (
                <div className="text-center text-gray-400">
                  <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-purple-500 mx-auto mb-4"></div>
                  <p className="font-semibold">Creating your masterpiece...</p>
                  <p className="text-sm">This can take a moment.</p>
                </div>
              )}
              {error && !isLoading && (
                <div className="text-center text-red-400 px-4">
                  <p className="font-bold">Oops! Something went wrong.</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
              {!isLoading && !error && generatedThumbnail && (
                <div className="relative group w-full h-full">
                  <img src={generatedThumbnail} alt="Generated YouTube Thumbnail" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <a
                      href={generatedThumbnail}
                      download="ai-thumbnail.png"
                      className="inline-flex items-center gap-2 bg-white/90 text-gray-900 font-bold py-3 px-6 rounded-lg hover:bg-white transition-colors transform hover:scale-105"
                    >
                      <DownloadIcon className="w-5 h-5" />
                      Download
                    </a>
                  </div>
                </div>
              )}
              {!isLoading && !error && !generatedThumbnail && (
                <div className="text-center text-gray-500">
                  <p>Your generated thumbnail will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
