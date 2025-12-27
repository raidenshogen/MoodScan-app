
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { AnalysisResult } from '../types';
import { generateAnalysisPDF } from '../services/pdfService';

const ResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result as AnalysisResult;

  if (!result) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p>Aucun résultat trouvé.</p>
          <button onClick={() => navigate('/')} className="mt-4 text-blue-600 font-bold">Retour à l'accueil</button>
        </div>
      </Layout>
    );
  }

  const getEmotionColor = (emotion: string) => {
    switch (emotion) {
      case 'Joy': return '#4CAF50';
      case 'Tristesse': return '#2196F3';
      case 'Colère': return '#F44336';
      case 'Surprise': return '#FF9800';
      case 'Peur': return '#9C27B0';
      case 'Dégoût': return '#795548';
      default: return '#64748B';
    }
  };

  const color = getEmotionColor(result.emotion);

  return (
    <Layout>
      <div className="max-w-md mx-auto space-y-8 pb-10">
        <header className="flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-soft text-slate-400">
            <i className="fas fa-chevron-left"></i>
          </button>
          <h2 className="font-bold text-lg">Résultats</h2>
          <button onClick={() => navigate('/')} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-soft text-blue-600">
            <i className="fas fa-home"></i>
          </button>
        </header>

        {/* Résultat Principal */}
        <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-10 text-center shadow-soft border border-slate-100 dark:border-slate-700 animate-fade-up">
           <div className="w-28 h-28 mx-auto mb-6 flex items-center justify-center rounded-full" style={{ backgroundColor: `${color}15` }}>
              <span className="text-6xl">{getEmotionEmoji(result.emotion)}</span>
           </div>
           <h1 className="text-4xl font-extrabold mb-2" style={{ color: color }}>{result.emotion}</h1>
           <p className="text-slate-500 font-medium mb-8">{(result.confidence * 100).toFixed(0)}% de confiance</p>
           
           <div className="w-full h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-1000" 
                style={{ width: `${result.confidence * 100}%`, backgroundColor: color }}
              ></div>
           </div>
        </div>

        {/* Suggestions */}
        <section className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-soft border border-slate-100 dark:border-slate-700 animate-fade-up" style={{ animationDelay: '0.2s' }}>
           <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Suggestions</h3>
           <div className="space-y-6">
             {result.suggestions.map((s, i) => (
               <div key={i} className="flex items-start space-x-4">
                 <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-50 dark:bg-blue-900/30 text-blue-600">
                    <i className="fas fa-lightbulb"></i>
                 </div>
                 <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-tight mb-1">{s}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">Action concrète pour votre bien-être.</p>
                 </div>
               </div>
             ))}
           </div>
        </section>

        {/* Motivation Section */}
        <section className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/50 rounded-[2rem] p-8 border border-blue-100 dark:border-slate-700 animate-fade-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center space-x-3 mb-4 text-blue-600 dark:text-blue-400">
            <i className="fas fa-quote-left text-xl"></i>
            <h3 className="text-lg font-bold">Motivation</h3>
          </div>
          <p className="text-slate-700 dark:text-slate-200 italic leading-relaxed font-medium">
            "{result.motivation}"
          </p>
        </section>

        <button 
          onClick={() => generateAnalysisPDF(result)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-[2rem] font-bold shadow-xl shadow-blue-200 flex items-center justify-center space-x-3 active:scale-95 transition-all"
        >
          <i className="fas fa-file-pdf"></i>
          <span>Rapport PDF</span>
        </button>
      </div>
    </Layout>
  );
};

const getEmotionEmoji = (emotion: string) => {
  const emojis: any = { Joy: '😊', Tristesse: '😢', Colère: '😠', Neutre: '😐', Surprise: '😲', Peur: '😨', Dégoût: '🤢' };
  return emojis[emotion] || '🙂';
};

export default ResultPage;
