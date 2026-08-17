const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Menjalankan cron job setiap jam 02:00 dini hari (atau untuk testing, kita bisa ubah frekuensinya)
// '0 2 * * *' = Setiap jam 2 pagi
// '*/5 * * * *' = Setiap 5 menit (untuk prototyping)

const startETLPipeline = () => {
  cron.schedule('*/5 * * * *', async () => {
    console.log('[ETL JOB] Memulai proses ekstraksi dari OLTP ke Data Warehouse (OLAP)...');
    
    try {
      // 1. Ekstraksi Data (Simulasi)
      // Mengambil nilai terbaru dari tabel transaksional Nilai
      const recentScores = await prisma.nilai.findMany({
        include: {
          mahasiswa: true,
          instrumenPenilaian: {
            include: {
              subCpmk: {
                include: {
                  cpmk: {
                    include: {
                      cpl: true
                    }
                  }
                }
              }
            }
          }
        },
      });

      console.log(`[ETL JOB] Ditemukan ${recentScores.length} data nilai untuk diproses.`);

      // 2. Transformasi & Load (Upsert ke tabel Dimensi dan Fakta)
      for (const score of recentScores) {
        
        // DimStudent
        const dimStudent = await prisma.dimStudent.upsert({
          where: { mahasiswaId: score.mahasiswa.id },
          update: {},
          create: {
            mahasiswaId: score.mahasiswa.id,
            nim: score.mahasiswa.nim,
            name: score.mahasiswa.name,
            cohortYear: score.mahasiswa.cohortYear,
          }
        });

        const cpl = score.instrumenPenilaian.subCpmk.cpmk.cpl;
        // DimCurriculum
        const dimCurriculum = await prisma.dimCurriculum.upsert({
          where: { cplId: cpl.id },
          update: {},
          create: {
            cplId: cpl.id,
            cplCode: cpl.code,
          }
        });

        // DimInstrument
        const dimInstrument = await prisma.dimInstrument.upsert({
          where: { instrumenPenilaianId: score.instrumenPenilaian.id },
          update: {},
          create: {
            instrumenPenilaianId: score.instrumenPenilaian.id,
            name: score.instrumenPenilaian.name,
            subCpmkCode: score.instrumenPenilaian.subCpmk.code,
            cpmkCode: score.instrumenPenilaian.subCpmk.cpmk.code,
          }
        });

        // Hitung skor terbobot
        const weight = score.instrumenPenilaian.subCpmk.weight || 1;
        const weightedScore = score.score * weight;

        // Fact Table Insert (Simulasi insert sederhana, biasanya dianalisis apakah sudah ada atau belum)
        await prisma.factStudentAchievement.create({
          data: {
            student_key: dimStudent.student_key,
            curriculum_key: dimCurriculum.curriculum_key,
            instrument_key: dimInstrument.instrument_key,
            raw_score: score.score,
            weighted_score: weightedScore,
          }
        });
      }

      console.log('[ETL JOB] Proses sinkronisasi selesai.');
    } catch (error) {
      console.error('[ETL JOB] Terjadi kesalahan saat memproses data:', error);
    }
  });

  console.log('Cron Job ETL telah dijadwalkan (Berjalan setiap 5 menit untuk prototipe).');
};

module.exports = startETLPipeline;
