"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/apiClient";
import CurriculumMap from "@/components/CurriculumMap";
import CurriculumMatrix from "@/components/CurriculumMatrix";

export default function KurikulumPage() {
  const [cplList, setCplList] = useState([]);
  const [mkList, setMkList] = useState([]);
  
  // States for CPL Form
  const [cplCode, setCplCode] = useState("");
  const [cplDesc, setCplDesc] = useState("");
  
  // States for MK Form
  const [mkCode, setMkCode] = useState("");
  const [mkName, setMkName] = useState("");
  const [mkCredits, setMkCredits] = useState("");
  const [mkDesc, setMkDesc] = useState("");

  // States for CPMK Form (Mapping)
  const [cpmkCode, setCpmkCode] = useState("");
  const [cpmkDesc, setCpmkDesc] = useState("");
  const [selectedCpls, setSelectedCpls] = useState([]);
  const [selectedMk, setSelectedMk] = useState("");

  // States for Sub-CPMK Form
  const [subCode, setSubCode] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [subWeight, setSubWeight] = useState("");
  const [selectedParentCpmk, setSelectedParentCpmk] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [expandedCplId, setExpandedCplId] = useState(null);
  const [expandedMkId, setExpandedMkId] = useState(null);

  // View state: 'map' or 'matrix'
  const [activeView, setActiveView] = useState('map');

  // States for Form Accordions (1=CPL, 2=MK, 3=CPMK, 4=Sub-CPMK)
  // Default: semua terbuka (true) agar mudah ditemukan awal, bisa di-close (false)
  const [openForms, setOpenForms] = useState({ 1: true, 2: true, 3: true, 4: true });
  const toggleForm = (id) => setOpenForms(prev => ({ ...prev, [id]: !prev[id] }));

  // States for Edit Modal
  const [editModal, setEditModal] = useState({ isOpen: false, type: "", data: null });

  const loadData = async () => {
    try {
      const [cplData, mkData] = await Promise.all([
        fetchWithAuth("/curriculum"),
        fetchWithAuth("/curriculum/mk")
      ]);
      setCplList(cplData);
      setMkList(mkData);
    } catch (err) {
      console.error("Error loading curriculum data:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  };

  // --- Create Functions ---
  const handleCplSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchWithAuth("/curriculum", {
        method: "POST",
        body: JSON.stringify({ code: cplCode, description: cplDesc }),
      });
      showMessage("success", "CPL berhasil ditambahkan!");
      setCplCode(""); setCplDesc("");
      loadData();
    } catch (err) {
      showMessage("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMkSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchWithAuth("/curriculum/mk", {
        method: "POST",
        body: JSON.stringify({ code: mkCode, name: mkName, credits: mkCredits, description: mkDesc }),
      });
      showMessage("success", "Mata Kuliah berhasil ditambahkan!");
      setMkCode(""); setMkName(""); setMkCredits(""); setMkDesc("");
      loadData();
    } catch (err) {
      showMessage("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCpmkSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchWithAuth("/curriculum/cpmk", {
        method: "POST",
        body: JSON.stringify({ code: cpmkCode, description: cpmkDesc, cplIds: selectedCpls, mataKuliahId: selectedMk }),
      });
      showMessage("success", "Mata Kuliah berhasil dihubungkan ke CPL (CPMK terbentuk)!");
      setCpmkCode(""); setCpmkDesc(""); setSelectedCpls([]); setSelectedMk("");
      loadData();
    } catch (err) {
      showMessage("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubCpmkSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchWithAuth("/curriculum/subcpmk", {
        method: "POST",
        body: JSON.stringify({ 
          code: subCode, 
          description: subDesc, 
          weight: subWeight,
          cpmkId: selectedParentCpmk 
        }),
      });
      showMessage("success", "Sub-CPMK berhasil dibuat!");
      setSubCode(""); setSubDesc(""); setSubWeight(""); setSelectedParentCpmk("");
      loadData();
    } catch (err) {
      showMessage("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Delete Functions ---
  const handleDelete = async (type, id) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus ${type.toUpperCase()} ini? Tindakan ini akan menghapus semua relasi terkait.`)) return;
    
    setLoading(true);
    try {
      let endpoint = "";
      if (type === "cpl") endpoint = `/curriculum/${id}`;
      if (type === "mk") endpoint = `/curriculum/mk/${id}`;
      if (type === "cpmk") endpoint = `/curriculum/cpmk/${id}`;
      if (type === "subcpmk") endpoint = `/curriculum/subcpmk/${id}`;

      await fetchWithAuth(endpoint, { method: "DELETE" });
      showMessage("success", `${type.toUpperCase()} berhasil dihapus!`);
      loadData();
    } catch (err) {
      showMessage("error", `Gagal menghapus ${type.toUpperCase()}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- Edit Functions ---
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let endpoint = "";
      let bodyData = {};

      if (editModal.type === "cpl") {
        endpoint = `/curriculum/${editModal.data.id}`;
        bodyData = { code: editModal.data.code, description: editModal.data.description };
      } else if (editModal.type === "mk") {
        endpoint = `/curriculum/mk/${editModal.data.id}`;
        bodyData = { 
          code: editModal.data.code, 
          name: editModal.data.name, 
          credits: editModal.data.credits,
          description: editModal.data.description
        };
      }

      await fetchWithAuth(endpoint, {
        method: "PUT",
        body: JSON.stringify(bodyData),
      });

      showMessage("success", `${editModal.type.toUpperCase()} berhasil diperbarui!`);
      setEditModal({ isOpen: false, type: "", data: null });
      loadData();
    } catch (err) {
      showMessage("error", `Gagal memperbarui: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Manajemen Kurikulum</h1>
      
      {message.text && (
        <div className={`mb-6 p-4 rounded-xl text-sm border ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
          {message.text}
        </div>
      )}

      {/* MODAL EDIT */}
      {editModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
            <h2 className="text-xl font-bold text-white mb-4">Edit {editModal.type.toUpperCase()}</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              {editModal.type === "cpl" && (
                <>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Kode CPL</label>
                    <input type="text" value={editModal.data.code} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, code: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" required />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Deskripsi</label>
                    <textarea value={editModal.data.description} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, description: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" rows={4} required />
                  </div>
                </>
              )}
              {editModal.type === "mk" && (
                <>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Kode MK</label>
                    <input type="text" value={editModal.data.code} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, code: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" required />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Nama MK</label>
                    <input type="text" value={editModal.data.name} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, name: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" required />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">SKS</label>
                    <input type="number" value={editModal.data.credits} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, credits: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" required />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Deskripsi</label>
                    <textarea value={editModal.data.description || ''} onChange={(e) => setEditModal({...editModal, data: {...editModal.data, description: e.target.value}})} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2" rows={3} />
                  </div>
                </>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditModal({ isOpen: false, type: "", data: null })} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">Batal</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors font-medium">Simpan Perubahan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Form Tambah CPL */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl h-fit overflow-hidden">
          <div 
            className="p-6 cursor-pointer flex justify-between items-center hover:bg-white/5 transition-colors"
            onClick={() => toggleForm(1)}
          >
            <h2 className="text-xl font-semibold text-white">1. Tambah CPL</h2>
            <span className="text-slate-400">{openForms[1] ? '▲' : '▼'}</span>
          </div>
          {openForms[1] && (
            <div className="p-6 pt-0">
              <form onSubmit={handleCplSubmit} className="space-y-4">
                <div>
              <label className="block text-sm text-slate-400 mb-1">Kode CPL</label>
              <input type="text" value={cplCode} onChange={(e) => setCplCode(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" placeholder="Misal: CPL-1" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Deskripsi</label>
              <textarea value={cplDesc} onChange={(e) => setCplDesc(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" rows={5} required />
            </div>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg">Simpan CPL</button>
              </form>
            </div>
          )}
        </div>

        {/* Form Tambah Mata Kuliah */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl h-fit overflow-hidden">
          <div 
            className="p-6 cursor-pointer flex justify-between items-center hover:bg-white/5 transition-colors"
            onClick={() => toggleForm(2)}
          >
            <h2 className="text-xl font-semibold text-white">2. Tambah Mata Kuliah</h2>
            <span className="text-slate-400">{openForms[2] ? '▲' : '▼'}</span>
          </div>
          {openForms[2] && (
            <div className="p-6 pt-0">
              <form onSubmit={handleMkSubmit} className="space-y-4">
                <div>
              <label className="block text-sm text-slate-400 mb-1">Kode MK</label>
              <input type="text" value={mkCode} onChange={(e) => setMkCode(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" placeholder="Misal: CS101" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Nama MK</label>
              <input type="text" value={mkName} onChange={(e) => setMkName(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">SKS</label>
              <input type="number" value={mkCredits} onChange={(e) => setMkCredits(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Deskripsi (Opsional)</label>
              <textarea value={mkDesc} onChange={(e) => setMkDesc(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" rows={2} />
            </div>
                <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded-lg">Simpan MK</button>
              </form>
            </div>
          )}
        </div>

        {/* Form Mapping CPMK */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl h-fit overflow-hidden">
          <div 
            className="p-6 cursor-pointer flex justify-between items-center hover:bg-white/5 transition-colors"
            onClick={() => toggleForm(3)}
          >
            <h2 className="text-xl font-semibold text-white">3. Mapping (Buat CPMK)</h2>
            <span className="text-slate-400">{openForms[3] ? '▲' : '▼'}</span>
          </div>
          {openForms[3] && (
            <div className="p-6 pt-0">
              <form onSubmit={handleCpmkSubmit} className="space-y-4">
                <div>
              <label className="block text-sm text-slate-400 mb-1">Mata Kuliah</label>
              <select value={selectedMk} onChange={(e) => setSelectedMk(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" required>
                <option value="">Pilih Mata Kuliah...</option>
                {mkList.map(mk => <option key={mk.id} value={mk.id}>{mk.code} - {mk.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Dukung CPL (Bisa Pilih Banyak)</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {cplList.map(cpl => (
                  <label key={cpl.id} className={`flex items-center gap-2 border px-3 py-1.5 rounded cursor-pointer transition-colors ${selectedCpls.includes(cpl.id) ? 'bg-purple-900/40 border-purple-500/50' : 'bg-slate-900/50 border-slate-700 hover:bg-slate-800'}`}>
                    <input 
                      type="checkbox" 
                      checked={selectedCpls.includes(cpl.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedCpls([...selectedCpls, cpl.id]);
                        else setSelectedCpls(selectedCpls.filter(id => id !== cpl.id));
                      }}
                      className="rounded border-slate-600 bg-slate-800 text-purple-600 focus:ring-purple-600 focus:ring-offset-slate-900 w-4 h-4" 
                    />
                    <span className={`text-sm ${selectedCpls.includes(cpl.id) ? 'text-purple-300 font-medium' : 'text-slate-300'}`}>{cpl.code}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Kode CPMK Baru</label>
              <input type="text" value={cpmkCode} onChange={(e) => setCpmkCode(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" placeholder="Misal: CPMK-1" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Deskripsi CPMK (Opsional)</label>
              <textarea value={cpmkDesc} onChange={(e) => setCpmkDesc(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" rows={2} placeholder="Deskripsi ringkas..." />
            </div>
                <button type="submit" disabled={loading || selectedCpls.length === 0} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-medium py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">Hubungkan (Buat CPMK)</button>
              </form>
            </div>
          )}
        </div>

        {/* Form Tambah Sub-CPMK */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl h-fit overflow-hidden">
          <div 
            className="p-6 cursor-pointer flex justify-between items-center hover:bg-white/5 transition-colors"
            onClick={() => toggleForm(4)}
          >
            <h2 className="text-xl font-semibold text-white">4. Tambah Sub-CPMK</h2>
            <span className="text-slate-400">{openForms[4] ? '▲' : '▼'}</span>
          </div>
          {openForms[4] && (
            <div className="p-6 pt-0">
              <form onSubmit={handleSubCpmkSubmit} className="space-y-4">
                <div>
              <label className="block text-sm text-slate-400 mb-1">CPMK Induk</label>
              <select value={selectedParentCpmk} onChange={(e) => setSelectedParentCpmk(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" required>
                <option value="">Pilih CPMK...</option>
                {cplList.flatMap(cpl => cpl.cpmk || []).map(cpmk => (
                  <option key={cpmk.id} value={cpmk.id}>{cpmk.code}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Kode Sub-CPMK</label>
              <input type="text" value={subCode} onChange={(e) => setSubCode(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" placeholder="Misal: Sub-CPMK-1.1" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Deskripsi</label>
              <textarea value={subDesc} onChange={(e) => setSubDesc(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" rows={2} required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Bobot Penilaian (%)</label>
              <input type="number" min="0" max="100" step="0.1" value={subWeight} onChange={(e) => setSubWeight(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-white rounded-lg px-4 py-2" placeholder="Misal: 20" required />
            </div>
                <button type="submit" disabled={loading} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 rounded-lg">Buat Sub-CPMK</button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Tampilan Data & Peta Visual */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 xl:col-span-1 h-[600px] overflow-y-auto custom-scrollbar">
          <h2 className="text-xl font-bold text-white mb-4 sticky top-0 bg-slate-900 p-2 z-10">Daftar Kurikulum</h2>
          
          <h3 className="text-lg font-semibold text-emerald-400 mb-3">CPL</h3>
          <ul className="space-y-2 mb-8">
            {cplList.map(cpl => (
              <li key={cpl.id} className="bg-slate-800/50 rounded-lg text-slate-300 overflow-hidden border border-slate-700/50">
                <div 
                  className="p-3 font-bold text-white cursor-pointer hover:bg-slate-700/50 flex justify-between items-center transition-colors"
                  onClick={() => setExpandedCplId(expandedCplId === cpl.id ? null : cpl.id)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-xs w-4">{expandedCplId === cpl.id ? '▲' : '▼'}</span>
                    <span>{cpl.code}</span>
                  </div>
                  <div className="flex gap-2 ml-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setEditModal({ isOpen: true, type: "cpl", data: cpl })} className="text-slate-400 hover:text-blue-400 transition-colors" title="Edit">✏️</button>
                    <button onClick={() => handleDelete("cpl", cpl.id)} className="text-slate-400 hover:text-red-400 transition-colors" title="Hapus">🗑️</button>
                  </div>
                </div>
                {expandedCplId === cpl.id && (
                  <div className="p-3 pt-2 text-sm text-slate-400 border-t border-slate-700/50 bg-slate-900/20 leading-relaxed">
                    {cpl.description}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <h3 className="text-lg font-semibold text-blue-400 mb-3">Mata Kuliah</h3>
          <ul className="space-y-2 pb-4">
            {mkList.map(mk => (
              <li key={mk.id} className="bg-slate-800/50 rounded-lg text-slate-300 overflow-hidden border border-slate-700/50">
                <div 
                  className="p-3 cursor-pointer hover:bg-slate-700/50 flex justify-between items-start transition-colors"
                  onClick={() => setExpandedMkId(expandedMkId === mk.id ? null : mk.id)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-xs w-4 mt-1">{expandedMkId === mk.id ? '▲' : '▼'}</span>
                    <div>
                      <span className="font-bold text-white">{mk.code}</span> - {mk.name} <span className="text-xs text-emerald-400">({mk.credits} SKS)</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setEditModal({ isOpen: true, type: "mk", data: mk })} className="text-slate-400 hover:text-blue-400 transition-colors" title="Edit">✏️</button>
                    <button onClick={() => handleDelete("mk", mk.id)} className="text-slate-400 hover:text-red-400 transition-colors" title="Hapus">🗑️</button>
                  </div>
                </div>
                {/* List CPMK in MK */}
                {expandedMkId === mk.id && mk.cpmk && mk.cpmk.length > 0 && (
                  <div className="p-3 pt-0 mt-1 border-t border-slate-700/50 bg-slate-900/20">
                    <div className="text-xs text-slate-400 mb-2 mt-2">CPMK Terhubung:</div>
                    <div className="flex flex-col gap-2">
                      {mk.cpmk.map(c => (
                        <div key={c.id} className="bg-slate-900/40 p-2 rounded border border-purple-500/20">
                          <div className="flex justify-between items-center text-xs text-purple-400 font-bold mb-1">
                            {c.code}
                            <button onClick={() => handleDelete("cpmk", c.id)} className="text-slate-500 hover:text-red-400">✕</button>
                          </div>
                          
                          {/* List Sub-CPMK in CPMK */}
                          {c.subCpmk && c.subCpmk.length > 0 && (
                            <div className="pl-2 border-l border-amber-500/30 mt-1 space-y-1">
                              {c.subCpmk.map(sub => (
                                <div key={sub.id} className="flex justify-between items-center text-[10px] text-amber-400 bg-amber-500/5 px-2 py-1 rounded">
                                  <span>{sub.code} ({sub.weight}%)</span>
                                  <button onClick={() => handleDelete("subcpmk", sub.id)} className="text-slate-500 hover:text-red-400">✕</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 xl:col-span-2 h-[600px] flex flex-col">
          {/* Header & Toggle */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Visualisasi & Pemetaan</h2>
            <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
              <button 
                onClick={() => setActiveView('map')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeView === 'map' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}
              >
                Peta Node (Graph)
              </button>
              <button 
                onClick={() => setActiveView('matrix')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeView === 'matrix' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}
              >
                Matriks Korelasi (Tabel)
              </button>
            </div>
          </div>

          <div className="flex-1 rounded-xl overflow-hidden relative border border-slate-700/50 bg-slate-950/50">
            {activeView === 'map' ? (
              <CurriculumMap cplList={cplList} mkList={mkList} />
            ) : (
              <CurriculumMatrix cplList={cplList} mkList={mkList} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
