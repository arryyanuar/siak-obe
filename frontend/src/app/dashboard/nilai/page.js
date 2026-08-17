"use client";

import { useState } from "react";
import { fetchWithAuth } from "@/lib/apiClient";

export default function NilaiPage() {
  const [mahasiswaId, setMahasiswaId] = useState("");
  const [instrumenPenilaianId, setInstrumenPenilaianId] = useState("");
  const [score, setScore] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await fetchWithAuth("/grades", {
        method: "POST",
        body: JSON.stringify({ 
          mahasiswaId: parseInt(mahasiswaId), 
          instrumenPenilaianId: parseInt(instrumenPenilaianId), 
          score: parseFloat(score) 
        }),
      });
      setMessage({ type: "success", text: "Nilai berhasil disimpan dan akan segera diproses oleh ETL!" });
      setMahasiswaId("");
      setInstrumenPenilaianId("");
      setScore("");
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">Input Nilai Ujian</h1>
      <p className="text-slate-400 mb-8">Masukkan nilai mentah mahasiswa. Sistem Assessment Engine akan otomatis memverifikasi kelayakan instrumen dengan validitas Aiken.</p>
      
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
        
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl text-sm border ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-slate-300 font-medium mb-2">ID Mahasiswa</label>
              <input
                type="number"
                value={mahasiswaId}
                onChange={(e) => setMahasiswaId(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Contoh: 1"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 font-medium mb-2">ID Instrumen Penilaian</label>
              <input
                type="number"
                value={instrumenPenilaianId}
                onChange={(e) => setInstrumenPenilaianId(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Contoh: 1"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm text-slate-300 font-medium mb-2">Skor Kualitatif (0 - 100)</label>
            <input
              type="number"
              step="0.1"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-2xl font-semibold"
              placeholder="0.0"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-xl px-4 py-4 transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-50 mt-4"
          >
            {loading ? "Menyimpan ke Database..." : "Simpan & Validasi Nilai"}
          </button>
        </form>
      </div>
    </div>
  );
}
