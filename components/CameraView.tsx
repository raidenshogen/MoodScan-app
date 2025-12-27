
import React, { useRef, useState, useCallback, useEffect } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => {
        track.stop();
        track.enabled = false;
      });
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Veuillez vérifier les permissions.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Capture the current frame
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // STOP THE CAMERA IMMEDIATELY after capturing the frame
        stopCamera();

        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl.split(',')[1]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
      <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
        <button 
          onClick={() => {
            stopCamera();
            onClose();
          }} 
          className="text-white bg-black/20 backdrop-blur-md w-10 h-10 rounded-full flex items-center justify-center"
        >
          <i className="fas fa-times"></i>
        </button>
      </div>

      {error ? (
        <div className="text-white text-center p-6">
          <p className="mb-4">{error}</p>
          <button 
            onClick={() => {
              stopCamera();
              onClose();
            }} 
            className="bg-white text-black px-6 py-2 rounded-full font-bold"
          >
            Retour
          </button>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-12 flex justify-center w-full">
            <button 
              onClick={capturePhoto}
              className="w-20 h-20 bg-white rounded-full border-8 border-gray-300/50 active:scale-90 transition-transform shadow-2xl"
            />
          </div>
          {/* Visual feedback for scanning */}
          <div className="absolute inset-0 pointer-events-none border-[2px] border-blue-500/30 m-8 rounded-3xl overflow-hidden">
            <div className="w-full h-[2px] bg-blue-500/50 shadow-[0_0_15px_blue] absolute top-0 animate-[scan_3s_linear_infinite]"></div>
          </div>
        </>
      )}
      <canvas ref={canvasRef} className="hidden" />
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default CameraView;
