const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { calculateAikenV } = require('../utils/aiken');

exports.submitGrade = async (req, res) => {
  const { mahasiswaId, instrumenPenilaianId, score } = req.body;
  
  if (!mahasiswaId || !instrumenPenilaianId || score === undefined) {
    return res.status(400).json({ message: 'mahasiswaId, instrumenPenilaianId, dan score wajib diisi' });
  }

  // 1. Cek Validitas Instrumen (Aiken V)
  const instrumen = await prisma.instrumenPenilaian.findUnique({
    where: { id: parseInt(instrumenPenilaianId) }
  });

  if (!instrumen) {
    return res.status(404).json({ message: 'Instrumen penilaian tidak ditemukan' });
  }

  if (!instrumen.isValid) {
    return res.status(403).json({ message: 'Instrumen penilaian ditolak karena Indeks Validitas Aiken tidak mencukupi batas minimum.' });
  }

  // 2. Simpan Nilai
  const nilai = await prisma.nilai.create({
    data: {
      mahasiswaId: parseInt(mahasiswaId),
      instrumenPenilaianId: parseInt(instrumenPenilaianId),
      score: parseFloat(score)
    }
  });

  res.status(201).json({ message: 'Nilai berhasil disimpan', data: nilai });
};
