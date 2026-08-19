import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl shadow-sm border border-gray-100">
      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
      <h3 className="text-lg font-semibold text-gray-800">Analyzing waste...</h3>
      <p className="text-gray-500 text-sm mt-2 text-center max-w-xs">
        Our AI model is currently identifying the material and determining the best disposal method.
      </p>
    </div>
  );
}
