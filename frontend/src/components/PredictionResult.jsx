import React from 'react';

export default function PredictionResult({ result }) {
  if (!result) return null;

  const { class: predictedClass, confidence, top_predictions, message } = result;
  
  const isUnknown = predictedClass === 'unknown';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 w-full">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Analysis Result</h2>
      
      {isUnknown ? (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <p className="text-orange-800 font-medium">{message}</p>
          <p className="text-sm text-orange-600 mt-2">Confidence: {confidence}%</p>
        </div>
      ) : (
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Identified Material</p>
            <p className="text-3xl font-black text-blue-600 capitalize mt-1">{predictedClass.replace('-', ' ')}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-800">{confidence}%</p>
            <p className="text-xs text-gray-500 font-medium">CONFIDENCE</p>
          </div>
        </div>
      )}

      {top_predictions && top_predictions.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gray-600 mb-3">Top Predictions</p>
          <div className="space-y-3">
            {top_predictions.map((pred, index) => (
              <div key={index} className="flex flex-col">
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize font-medium text-gray-700">{pred.class.replace('-', ' ')}</span>
                  <span className="text-gray-500">{pred.confidence}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${index === 0 && !isUnknown ? 'bg-blue-500' : 'bg-gray-400'}`} 
                    style={{ width: `${Math.max(0, Math.min(100, pred.confidence))}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
