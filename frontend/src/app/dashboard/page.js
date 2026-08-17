import RadarChart from '@/components/RadarChart';
import Heatmap from '@/components/Heatmap';

export default function DashboardHome() {
  const radarData = [
    { cplCode: 'CPL-1 (Sikap)', score: 85, target: 80 },
    { cplCode: 'CPL-2 (Pengetahuan)', score: 90, target: 80 },
    { cplCode: 'CPL-3 (Keterampilan Umum)', score: 75, target: 80 },
    { cplCode: 'CPL-4 (Keterampilan Khusus)', score: 92, target: 80 },
    { cplCode: 'CPL-5 (Etika Profesi)', score: 88, target: 80 },
  ];

  return (
    <div>
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-white">
          Selamat Datang di SIAK-OBE
        </h1>
        <p className="text-slate-400 text-lg">
          Ringkasan analitik dan capaian kurikulum secara real-time.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-12">
        <div className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
          <RadarChart data={radarData} />
        </div>
        <div className="flex flex-col justify-center gap-6">
           <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl">
             <h3 className="text-lg font-bold text-blue-400 mb-2">Total Mahasiswa Terpantau</h3>
             <p className="text-4xl font-extrabold text-white">1,248</p>
           </div>
           <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl">
             <h3 className="text-lg font-bold text-emerald-400 mb-2">Instrumen Tervalidasi (Aiken)</h3>
             <p className="text-4xl font-extrabold text-white">186</p>
           </div>
        </div>
      </div>

      <section>
        <Heatmap />
      </section>
    </div>
  );
}
