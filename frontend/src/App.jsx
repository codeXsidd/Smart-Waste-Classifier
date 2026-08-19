import React, { useState } from 'react';
import { Camera as CameraIcon, UploadCloud, Leaf, AlertCircle } from 'lucide-react';
import ImageUpload from './components/ImageUpload';
import CameraCapture from './components/CameraCapture';
import PredictionResult from './components/PredictionResult';
import BinRecommendation from './components/BinRecommendation';
import Loading from './components/Loading';

function App() {
  const [mode, setMode] = useState('upload'); // 'upload' or 'camera'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleImageSelect = (file, url) => {
    setSelectedFile(file);
    setPreviewUrl(url);
    setResult(null);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to connect to the backend server. Make sure it is running.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-2">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
            <Leaf className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">Smart Waste Classifier</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3 tracking-tight">AI-Powered Waste Classification</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Upload an image or take a photo of your waste to get instant categorization and recycling instructions.</p>
        </div>

        <div className="grid md:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="md:col-span-5 flex flex-col gap-4">
            
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
                <button 
                  onClick={() => { setMode('upload'); reset(); }}
                  className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition ${mode === 'upload' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <UploadCloud size={16} /> Upload Image
                </button>
                <button 
                  onClick={() => { setMode('camera'); reset(); }}
                  className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition ${mode === 'camera' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <CameraIcon size={16} /> Camera
                </button>
              </div>

              {mode === 'upload' ? (
                <ImageUpload onImageSelect={handleImageSelect} />
              ) : (
                <CameraCapture 
                  onImageCapture={handleImageSelect} 
                  onCancel={() => setMode('upload')} 
                />
              )}

              <button
                onClick={handleAnalyze}
                disabled={!selectedFile || loading}
                className={`w-full mt-4 py-3 rounded-lg font-bold text-lg transition-all ${
                  !selectedFile || loading 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg active:scale-[0.98]'
                }`}
              >
                {loading ? 'Processing...' : 'Analyze Waste'}
              </button>
              
              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-start gap-2 text-sm border border-red-100">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
            </div>
            
            {previewUrl && !loading && !result && mode === 'camera' && (
               <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 mt-2">
                 <img src={previewUrl} alt="Captured preview" className="w-full h-auto rounded-lg" />
               </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="md:col-span-7 flex flex-col gap-6">
            {loading ? (
              <Loading />
            ) : result ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
                <PredictionResult result={result} />
                <BinRecommendation result={result} />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50 p-8 min-h-[300px]">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Leaf className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-500">Ready for Analysis</h3>
                <p className="text-gray-400 text-center max-w-sm mt-2 text-sm">
                  Upload an image on the left and click Analyze Waste to see the results here.
                </p>
              </div>
            )}
          </div>
          
        </div>
      </main>
    </div>
  );
}

export default App;
