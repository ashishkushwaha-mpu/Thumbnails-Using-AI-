
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

export const Header: React.FC = () => {
  return (
    <header className="py-4 md:py-6">
      <div className="container mx-auto px-4 flex justify-center items-center gap-3">
        <SparklesIcon className="w-8 h-8 md:w-10 md:h-10 text-purple-400" />
        <h1 className="text-2xl md:text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">
          AI Thumbnail Maker
        </h1>
      </div>
    </header>
  );
};
