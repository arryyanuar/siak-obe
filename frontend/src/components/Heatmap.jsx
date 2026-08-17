"use client";

import React from 'react';

// Simulasi data heatmap: Baris (Sub-CPMK), Kolom (Angkatan)
const mockData = {
  cohorts: ['2023', '2024', '2025', '2026'],
  subCpmk: ['Sub-CPMK 1.1', 'Sub-CPMK 1.2', 'Sub-CPMK 2.1', 'Sub-CPMK 3.1'],
  matrix: [
    [85, 88, 92, 95], // Sub-CPMK 1.1
    [60, 65, 70, 75], // Sub-CPMK 1.2 (Ada hambatan)
    [90, 85, 88, 90], // Sub-CPMK 2.1
    [75, 72, 68, 65], // Sub-CPMK 3.1 (Menurun)
  ]
};

function getColorBasedOnScore(score) {
  if (score >= 85) return 'bg-emerald-500/80';
  if (score >= 75) return 'bg-yellow-500/80';
  if (score >= 60) return 'bg-orange-500/80';
  return 'bg-red-500/80';
}

export default function Heatmap() {
  return (
    <div className="w-full bg-slate-900/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl overflow-x-auto">
      <h3 className="text-xl font-semibold text-white mb-6">Heatmap Hambatan Sub-Kompetensi per Angkatan</h3>
      
      <div className="min-w-[600px]">
        {/* Header (Cohorts) */}
        <div className="flex mb-2">
          <div className="w-40 shrink-0"></div>
          {mockData.cohorts.map((cohort, idx) => (
            <div key={idx} className="flex-1 text-center text-slate-400 font-medium text-sm">
              Angkatan {cohort}
            </div>
          ))}
        </div>

        {/* Rows (Sub-CPMK) */}
        <div className="flex flex-col gap-2">
          {mockData.subCpmk.map((sub, rowIdx) => (
            <div key={rowIdx} className="flex items-center">
              <div className="w-40 shrink-0 text-slate-300 font-medium text-sm pr-4 text-right">
                {sub}
              </div>
              {mockData.matrix[rowIdx].map((score, colIdx) => (
                <div 
                  key={colIdx} 
                  className={`flex-1 h-12 rounded-lg mx-1 flex items-center justify-center text-white font-bold text-sm transition-all hover:scale-105 cursor-crosshair ${getColorBasedOnScore(score)}`}
                  title={`Skor: ${score}`}
                >
                  {score}%
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* Legend */}
      <div className="mt-8 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-emerald-500/80"></div><span className="text-slate-400 text-sm">Sangat Baik (≥85)</span></div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-yellow-500/80"></div><span className="text-slate-400 text-sm">Baik (75-84)</span></div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-orange-500/80"></div><span className="text-slate-400 text-sm">Cukup (60-74)</span></div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-red-500/80"></div><span className="text-slate-400 text-sm">Kurang (&lt;60)</span></div>
      </div>
    </div>
  );
}
