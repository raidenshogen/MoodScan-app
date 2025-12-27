
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { User, AnalysisResult } from '../types';
import { DatabaseService } from '../services/dbService';
import { analyzeWeeklyTrend } from '../services/geminiService';
import { generateWeeklyReportPDF } from '../services/pdfService';

interface HistoryProps {
  user: User;
}

const History: React.FC<HistoryProps> = ({ user }) => {
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGeneratingWeekly, setIsGeneratingWeekly] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      const results = await DatabaseService.getHistory(user.id);
      setHistory(results);
      setLoading(false);
    };
    fetchHistory();
  }, [user.id]);

  // Calcul des statistiques de la semaine
  const weeklyStats = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    const lastSevenDaysData = history.filter(h => new Date(h.timestamp) >= sevenDaysAgo);
    
    // Compter les jours distincts avec au moins une analyse
    const distinctDays = new Set(
      lastSevenDaysData.map(h => new Date(h.timestamp).toLocaleDateString())
    );

    return {
      data: lastSevenDaysData,
      distinctDaysCount: distinctDays.size,
      isEligible: distinctDays.size >= 4,
      isPerfect: distinctDays.size >= 7
    };
  }, [history]);

  const handleWeeklyReport = async () => {
    if (!weeklyStats.isEligible) {
      alert(`Il vous faut au moins 4 jours d'analyses différents cette semaine. Vous en avez actuellement ${weeklyStats.distinctDaysCount}.`);
      return;
    }

    setIsGeneratingWeekly(true);
    try {
      const insights = await analyzeWeeklyTrend(weeklyStats.data);
      generateWeeklyReportPDF(weeklyStats.data, insights, user.email);
    } catch (err) {
      alert("Erreur lors de la génération du rapport.");
    } finally {
      setIsGeneratingWeekly(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-black dark:hover:text-white">
              <i className="fas fa-chevron-left text-xl"></i>
            </button>
            <h1 className="text-2xl font-bold">Historique</h1>
          </div>
          
          {history.length > 0 && (
            <button 
              onClick={handleWeeklyReport}
              disabled={isGeneratingWeekly || !weeklyStats.isEligible}
              className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg flex items-center space-x-2 active:scale-95 transition-all disabled:opacity-50 ${
                weeklyStats.isEligible 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-200 dark:shadow-none' 
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed shadow-none'
              }`}
            >
              {isGeneratingWeekly ? (
                <i className="fas fa-circle-notch fa-spin"></i>
              ) : (
                <i className="fas fa-calendar-check"></i>
              )}
              <span>Bilan Hebdo</span>
            </button>
          )}
        </header>

        {/* Bannière de conseil / progression */}
        {history.length > 0 && (
          <div className={`p-4 rounded-2xl border flex items-start space-x-3 animate-fade-up ${
            weeklyStats.isPerfect 
            ? 'bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-800' 
            : weeklyStats.isEligible
            ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800'
            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              weeklyStats.isPerfect ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
            }`}>
              <i className={`fas ${weeklyStats.isPerfect ? 'fa-check-circle' : 'fa-info-circle'} text-sm`}></i>
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Progression Hebdomadaire</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {weeklyStats.isPerfect 
                  ? "Parfait ! Votre bilan est basé sur 7 jours complets, offrant une précision maximale." 
                  : weeklyStats.isEligible
                  ? `Bilan disponible (${weeklyStats.distinctDaysCount}/7 jours). Note : Pour un rapport plus détaillé et précis, essayez d'analyser vos émotions chaque jour pendant une semaine complète.`
                  : `Analysez vos émotions encore ${4 - weeklyStats.distinctDaysCount} jour(s) pour débloquer votre premier bilan IA.`
                }
              </p>
              <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${weeklyStats.isPerfect ? 'bg-green-500' : 'bg-blue-500'}`}
                  style={{ width: `${(weeklyStats.distinctDaysCount / 7) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <i className="fas fa-circle-notch fa-spin text-3xl text-blue-600"></i>
            <p className="text-gray-500">Récupération de vos données...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-box-open text-gray-400 text-3xl"></i>
            </div>
            <h3 className="font-bold text-lg">Aucune donnée</h3>
            <p className="text-gray-500 mt-2">Réalisez votre première analyse pour voir votre historique.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => navigate('/result', { state: { result: item } })}
                className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-700 flex items-center hover:shadow-lg transition-all cursor-pointer group"
              >
                <div className="w-16 h-16 bg-blue-50 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-3xl mr-4 group-hover:scale-110 transition-transform">
                  {getEmotionEmoji(item.emotion)}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg">{item.emotion}</h4>
                  <div className="flex items-center text-gray-500 text-xs mt-1">
                    <i className="far fa-calendar mr-1"></i>
                    {new Date(item.timestamp).toLocaleDateString()}
                    <span className="mx-2">•</span>
                    <i className="far fa-clock mr-1"></i>
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-blue-600 font-black text-xl">{(item.confidence * 100).toFixed(0)}<span className="text-xs">%</span></div>
                  <i className="fas fa-chevron-right text-gray-300 text-xs"></i>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isGeneratingWeekly && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[40px] shadow-2xl max-w-xs w-full text-center">
             <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-robot text-3xl text-blue-600 dark:text-blue-400 animate-bounce"></i>
             </div>
             <h3 className="text-xl font-bold mb-2">Génération du Bilan</h3>
             <p className="text-gray-500 text-sm mb-4">L'IA analyse vos {weeklyStats.distinctDaysCount} jours de données...</p>
             <div className="w-full bg-gray-100 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full animate-[progress_2s_ease-in-out_infinite] w-1/2"></div>
             </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

const getEmotionEmoji = (emotion: string) => {
  switch (emotion) {
    case 'Joy': return '😊';
    case 'Tristesse': return '😢';
    case 'Colère': return '😠';
    case 'Neutre': return '😐';
    case 'Surprise': return '😲';
    case 'Peur': return '😨';
    case 'Dégoût': return '🤢';
    default: return '🙂';
  }
};

export default History;
