"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Default tertutup untuk efisiensi layar
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const userInfo = localStorage.getItem("user_info");

    if (!token || !userInfo) {
      router.push("/login");
    } else {
      setUser(JSON.parse(userInfo));
    }
  }, [router]);

  if (!user) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Memuat...</div>;

  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("user_info");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden">
      
      {/* Sidebar Overlay (Khusus Mobile) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 flex flex-col p-6 transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            SIAK-OBE
          </h2>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
            title="Tutup Menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <nav className="flex-1 space-y-2">
          <Link href="/dashboard" className="block px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-all text-slate-300 hover:text-white">
            Dashboard Utama
          </Link>
          <Link href="/dashboard/kurikulum" className="block px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-all text-slate-300 hover:text-white">
            Manajemen Kurikulum
          </Link>
          <Link href="/dashboard/nilai" className="block px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-all text-slate-300 hover:text-white">
            Input Nilai
          </Link>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="mb-4">
            <p className="text-sm font-semibold text-white">{user.username}</p>
            <p className="text-xs text-slate-400 uppercase tracking-wider">{user.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all text-sm font-medium"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 h-screen overflow-y-auto relative transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:ml-64' : 'ml-0'}`}>
        
        {/* Header / Burger Button Area */}
        <div className="sticky top-0 z-30 p-4 flex items-center bg-slate-950/80 backdrop-blur-md">
          {!isSidebarOpen && (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 mr-4 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors border border-slate-700 shadow-lg flex items-center gap-2"
              title="Buka Menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              <span className="text-sm font-medium hidden sm:block">Menu</span>
            </button>
          )}
        </div>

        <div className="absolute inset-0 z-0 pointer-events-none mt-16">
          <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
        </div>
        
        {/* Content Wrapper */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-12">
          {children}
        </div>
      </main>
    </div>
  );
}
