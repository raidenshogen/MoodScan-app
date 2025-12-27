
import React from 'react';

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white p-6 overflow-hidden">
      <div className="animate-elastic">
        <div className="w-32 h-32 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.4)] bg-gradient-to-tl from-[#2575FC] to-[#6A11CB]">
            <i className="fas fa-face-smile text-6xl text-white"></i>
        </div>
      </div>
      
      <div className="mt-10 text-center space-y-2 opacity-0 animate-fade-up" style={{ animationDelay: '0.4s' }}>
        <h1 className="text-4xl font-extrabold tracking-tight">EmotiScan</h1>
        <p className="text-slate-400 font-medium text-sm">L'intelligence émotionnelle à portée de main</p>
      </div>
      
      <div className="mt-16 opacity-0 animate-fade-up" style={{ animationDelay: '0.8s' }}>
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    </div>
  );
};

export default SplashScreen;
