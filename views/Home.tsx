
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import CameraView from '../components/CameraView';
import { User, AnalysisResult } from '../types';
import { analyzeEmotion } from '../services/geminiService';
import { DatabaseService } from '../services/dbService';

interface HomeProps {
  user: User;
}

const Home: React.FC<HomeProps> = ({ user }) => {
  const [showCamera, setShowCamera] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState("");
  const [recentAnalyses, setRecentAnalyses] = useState<AnalysisResult[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecent = async () => {
      const history = await DatabaseService.getHistory(user.id);
      setRecentAnalyses(history.slice(0, 5));
    };
    fetchRecent();
  }, [user.id]);

  const processImage = async (base64: string) => {
    setIsAnalyzing(true);
    setShowCamera(false);
    
    const steps = ["Initialisation...", "Scan facial...", "IA en cours...", "Finalisation..."];
    let step = 0;
    const interval = setInterval(() => {
      setAnalysisStep(steps[step % steps.length]);
      step++;
    }, 500);

    try {
      const result = await analyzeEmotion(base64, user.id);
      await DatabaseService.saveAnalysis(result);
      clearInterval(interval);
      navigate('/result', { state: { result } });
    } catch (err) {
      clearInterval(interval);
      alert("Erreur d'analyse.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto space-y-8 pb-10">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Analyse émotionnelle</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Détectez vos émotions en temps réel</p>
          </div>
          <button onClick={() => navigate('/profile')} className="w-12 h-12 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
            <i className="fas fa-user"></i>
          </button>
        </header>

        {/* Action Card Principal */}
        <div className="bg-gradient-to-br from-[#4A6CF7] to-[#3B82F6] rounded-[2rem] p-8 text-white shadow-xl shadow-blue-200 dark:shadow-none overflow-hidden relative">
          <div className="relative z-10 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
              <i className="fas fa-face-smile text-3xl"></i>
            </div>
            <h3 className="text-2xl font-bold mb-2">Scanner une émotion</h3>
            <p className="text-blue-100 text-sm mb-10 max-w-[280px] mx-auto leading-relaxed">Prenez une photo ou importez une image pour décoder votre humeur.</p>
            
            <div className="grid grid-cols-2 gap-4">
              <label className="bg-white/20 backdrop-blur-lg border border-white/30 p-5 rounded-3xl flex flex-col items-center justify-center space-y-2 cursor-pointer active:scale-95 transition-all">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => processImage((reader.result as string).split(',')[1]);
                    reader.readAsDataURL(file);
                  }
                }} />
                <i className="fas fa-image text-2xl"></i>
                <div className="text-xs font-bold uppercase tracking-widest mt-1">Galerie</div>
              </label>

              <button 
                onClick={() => setShowCamera(true)}
                className="bg-white/20 backdrop-blur-lg border border-white/30 p-5 rounded-3xl flex flex-col items-center justify-center space-y-2 active:scale-95 transition-all"
              >
                <i className="fas fa-camera text-2xl"></i>
                <div className="text-xs font-bold uppercase tracking-widest mt-1">Caméra</div>
              </button>
            </div>
          </div>
          {/* Décoration d'arrière-plan */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-xl text-slate-800 dark:text-white">Dernières analyses</h3>
            <button onClick={() => navigate('/history')} className="text-blue-600 text-sm font-bold">Voir tout</button>
          </div>
          
          <div className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar">
            {recentAnalyses.length === 0 ? (
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-3xl p-10 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-400 text-sm">Aucune analyse récente</p>
              </div>
            ) : (
              recentAnalyses.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => navigate('/result', { state: { result: item } })}
                  className="min-w-[160px] bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-soft cursor-pointer hover:translate-y-[-4px] transition-all"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center text-xl">
                       {getEmotionEmoji(item.emotion)}
                    </div>
                    <h4 className="font-bold text-slate-700 dark:text-white">{item.emotion}</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full" 
                        style={{ width: `${item.confidence * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {showCamera && (
        <CameraView onCapture={processImage} onClose={() => setShowCamera(false)} />
      )}

      {isAnalyzing && (
        <div className="fixed inset-0 z-[100] bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-8">
           <div className="w-24 h-24 border-8 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-8"></div>
           <h2 className="text-2xl font-black uppercase tracking-tighter mb-2">{analysisStep}</h2>
           <p className="text-slate-500 text-center">Notre IA décode vos micro-expressions...</p>
        </div>
      )}
    </Layout>
  );
};

const getEmotionEmoji = (emotion: string) => {
  const emojis: any = { Joy: '😊', Tristesse: '😢', Colère: '😠', Neutre: '😐', Surprise: '😲', Peur: '😨', Dégoût: '🤢' };
  return emojis[emotion] || '🙂';
};

export default Home;
