
import { jsPDF } from "jspdf";
import { AnalysisResult } from "../types";

export const generateAnalysisPDF = (result: AnalysisResult) => {
  const doc = new jsPDF();
  const date = new Date(result.timestamp).toLocaleString();

  doc.setFontSize(22);
  doc.setTextColor(33, 150, 243);
  doc.text("MoodScan AI - Rapport d'Analyse", 20, 30);

  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`Généré le: ${date}`, 20, 40);

  doc.setDrawColor(200, 200, 200);
  doc.line(20, 45, 190, 45);

  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(`Émotion Détectée: ${result.emotion}`, 20, 60);
  doc.text(`Score de Confiance: ${(result.confidence * 100).toFixed(1)}%`, 20, 70);

  doc.setFontSize(12);
  doc.text("Description:", 20, 85);
  doc.setFont("helvetica", "italic");
  const descriptionLines = doc.splitTextToSize(result.description, 170);
  doc.text(descriptionLines, 20, 92);

  doc.setFont("helvetica", "normal");
  doc.text("Suggestions Personnalisées:", 20, 115);
  result.suggestions.forEach((s, i) => {
    doc.text(`- ${s}`, 25, 125 + (i * 10));
  });

  doc.text("Message de Motivation:", 20, 165);
  const motivationLines = doc.splitTextToSize(result.motivation, 170);
  doc.text(motivationLines, 20, 172);

  doc.save(`MoodScan_Report_${result.id}.pdf`);
};

export const generateWeeklyReportPDF = (
  weeklyHistory: AnalysisResult[], 
  insights: { summary: string; improvementScore: number; insight: string },
  email: string
) => {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleDateString();

  doc.setFillColor(33, 150, 243);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.text("Bilan Émotionnel Hebdomadaire", 20, 25);
  
  doc.setFontSize(10);
  doc.text(`Utilisateur: ${email} | Période: 7 derniers jours`, 20, 35);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text("Résumé de votre progression", 20, 55);
  
  doc.setFontSize(40);
  doc.setTextColor(76, 175, 80);
  doc.text(`${insights.improvementScore}%`, 20, 75);
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text("Score d'Amélioration", 65, 75);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  const summaryLines = doc.splitTextToSize(insights.summary, 170);
  doc.text(summaryLines, 20, 90);

  doc.setDrawColor(230, 230, 230);
  doc.line(20, 110, 190, 110);

  doc.setFontSize(14);
  doc.text("Historique de la semaine", 20, 120);
  doc.setFontSize(10);
  weeklyHistory.slice(0, 10).forEach((h, i) => {
    const y = 130 + (i * 8);
    doc.text(`${new Date(h.timestamp).toLocaleDateString()}: ${h.emotion}`, 25, y);
    doc.text(`${(h.confidence * 100).toFixed(0)}%`, 170, y);
  });

  doc.setFillColor(245, 245, 245);
  doc.rect(15, 210, 180, 40, 'F');
  doc.setFontSize(12);
  doc.text("Le conseil de votre IA :", 20, 220);
  doc.setFont("helvetica", "italic");
  const insightLines = doc.splitTextToSize(insights.insight, 170);
  doc.text(insightLines, 25, 228);

  doc.save(`MoodScan_Weekly_${dateStr.replace(/\//g, '-')}.pdf`);
};
