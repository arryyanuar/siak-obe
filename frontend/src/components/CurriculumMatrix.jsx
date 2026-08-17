"use client";
import React from 'react';

export default function CurriculumMatrix({ cplList, mkList }) {
  // Sort CPL alphabetically by code for consistent column ordering
  const sortedCPLs = [...cplList].sort((a, b) => a.code.localeCompare(b.code));

  return (
    <div className="w-full h-full bg-slate-900/50 rounded-xl overflow-auto custom-scrollbar">
      <table className="w-full text-left border-collapse text-sm text-slate-300">
        <thead className="bg-slate-800 sticky top-0 z-10 text-slate-200 shadow-md">
          <tr>
            <th className="p-4 border-b border-slate-700 whitespace-nowrap font-bold">Mata Kuliah / CPMK</th>
            {sortedCPLs.map(cpl => (
              <th 
                key={cpl.id} 
                className="p-4 border-b border-slate-700 text-center whitespace-nowrap font-semibold cursor-help" 
                title={cpl.description}
              >
                {cpl.code}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mkList.map((mk, idx) => {
            const hasCpmk = mk.cpmk && mk.cpmk.length > 0;
            return (
              <React.Fragment key={mk.id}>
                {/* MK Row */}
                <tr className={`${idx % 2 === 0 ? 'bg-slate-900/40' : 'bg-slate-800/40'} hover:bg-slate-700/30 transition-colors`}>
                  <td className="p-3 pl-4 font-semibold text-white whitespace-nowrap">
                    {mk.code} - {mk.name} <span className="text-xs text-emerald-400 font-normal ml-2">({mk.credits} SKS)</span>
                  </td>
                  {/* For MK row, aggregate if ANY CPMK connects to the CPL column */}
                  {sortedCPLs.map(cpl => {
                    const isConnected = mk.cpmk?.some(cpmk => cpmk.cpls?.some(c => c.id === cpl.id));
                    return (
                      <td key={cpl.id} className="p-3 text-center border-l border-slate-700/30">
                        {isConnected ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 font-bold" title="Terkorelasi">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-700">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                {/* CPMK Sub-Rows */}
                {hasCpmk && mk.cpmk.map((cpmk, subIdx) => (
                  <tr key={cpmk.id} className="bg-slate-900/20 text-xs hover:bg-slate-800/40">
                    <td className={`p-2 pl-10 border-slate-700/50 text-slate-400 ${subIdx === mk.cpmk.length - 1 ? 'border-b' : ''}`}>
                      <span className="mr-2 text-slate-600">↳</span> 
                      <span className="font-medium text-purple-400">{cpmk.code}</span>
                    </td>
                    {sortedCPLs.map(cpl => {
                      const isConnected = cpmk.cpls?.some(c => c.id === cpl.id);
                      return (
                        <td key={cpl.id} className={`p-2 text-center border-l border-slate-700/50 ${subIdx === mk.cpmk.length - 1 ? 'border-b' : ''}`}>
                          {isConnected ? (
                            <span className="text-purple-400 font-bold" title={`Terhubung ke ${cpl.code}`}>●</span>
                          ) : (
                            <span className="text-slate-800">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            );
          })}
          {mkList.length === 0 && (
            <tr>
              <td colSpan={sortedCPLs.length + 1} className="p-8 text-center text-slate-500 italic">
                Belum ada data Mata Kuliah. Silakan tambahkan Mata Kuliah terlebih dahulu.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
