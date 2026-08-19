import React, { useRef, useState, useCallback } from 'react';
import { Camera, X, RefreshCw } from 'lucide-react';

export default function CameraCapture({ onImageCapture, onCancel }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError('');
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError('Could not access camera. Please allow permissions.');
    }
  }, []);

  React.useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
          const previewUrl = canvas.toDataURL('image/jpeg');
          stopCamera();
          onImageCapture(file, previewUrl);
        }
      }, 'image/jpeg', 0.9);
    }
  };

  return (
    <div className="relative w-full h-64 bg-black rounded-xl overflow-hidden flex flex-col">
      {error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <div className="flex gap-4">
            <button 
              onClick={startCamera}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <RefreshCw size={16} /> Retry
            </button>
            <button 
              onClick={onCancel}
              className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={handleCapture}
              className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-4 border-gray-300 hover:bg-gray-200 transition"
              title="Capture"
            >
              <Camera size={24} className="text-black" />
            </button>
          </div>
          
          <button 
            onClick={() => { stopCamera(); onCancel(); }}
            className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
          >
            <X size={20} />
          </button>
        </>
      )}
    </div>
  );
}
