import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-gray-900 bg-gray-950 py-12 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-600/20 border border-primary-500/30 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary-400" />
          </div>
          <span className="text-sm font-semibold text-gray-200">PrepGenius AI</span>
          <span className="text-xs text-gray-600">| Complete AI Interview Prep Platform</span>
        </div>

        <div className="text-xs text-gray-500 flex items-center gap-1">
          Built for focused, practical interview preparation
        </div>

        <div className="text-xs text-gray-600">
          © {new Date().getFullYear()} PrepGenius. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
