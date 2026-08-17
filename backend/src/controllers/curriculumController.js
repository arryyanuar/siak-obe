const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getAllCPL = async (req, res) => {
  const cpl = await prisma.cPL.findMany({
    include: {
      cpmks: {
        include: { subCpmk: true }
      }
    }
  });
  res.json(cpl);
};

exports.createCPL = async (req, res) => {
  const { code, description } = req.body;
  if (!code || !description) return res.status(400).json({ message: 'Code dan Description wajib diisi' });

  const cpl = await prisma.cPL.create({ data: { code, description } });
  res.status(201).json({ message: 'CPL berhasil dibuat', data: cpl });
};

exports.getAllMataKuliah = async (req, res) => {
  const mk = await prisma.mataKuliah.findMany({
    include: {
      cpmk: {
        include: { cpls: true, subCpmk: true }
      }
    }
  });
  res.json(mk);
};

exports.createMataKuliah = async (req, res) => {
  const { code, name, credits, description } = req.body;
  if (!code || !name || !credits) return res.status(400).json({ message: 'Code, Name, dan Credits wajib diisi' });

  const mk = await prisma.mataKuliah.create({
    data: { code, name, credits: parseInt(credits), description: description || '' }
  });
  res.status(201).json({ message: 'Mata Kuliah berhasil dibuat', data: mk });
};

// --- CPMK (Mapping CPL ke MK) ---
exports.createCPMK = async (req, res) => {
  const { code, description, cplIds, mataKuliahId } = req.body;
  
  if (!code || !cplIds || !Array.isArray(cplIds) || cplIds.length === 0 || !mataKuliahId) {
    return res.status(400).json({ message: 'Code, CPL IDs (array), dan Mata Kuliah ID wajib diisi' });
  }

  try {
    // Cek apakah CPMK dengan kode ini sudah ada di MK yang sama
    const existingCPMK = await prisma.cPMK.findFirst({
      where: {
        code: code,
        mataKuliahId: parseInt(mataKuliahId)
      }
    });

    if (existingCPMK) {
      // Dipakai ulang (Reuse): tambahkan relasi CPL baru ke CPMK yang sudah ada
      const updatedCpmk = await prisma.cPMK.update({
        where: { id: existingCPMK.id },
        data: {
          description: description ? description : undefined, // Update deskripsi jika diisi
          cpls: { connect: cplIds.map(id => ({ id: parseInt(id) })) }
        },
        include: { cpls: true }
      });
      return res.status(200).json({ message: 'CPMK sudah ada, mapping CPL berhasil ditambahkan (dipakai ulang)', data: updatedCpmk });
    }

    // Jika belum ada, buat baru
    const cpmk = await prisma.cPMK.create({
      data: { 
        code, 
        description: description || '',
        mataKuliah: { connect: { id: parseInt(mataKuliahId) } },
        cpls: { connect: cplIds.map(id => ({ id: parseInt(id) })) }
      },
      include: { cpls: true }
    });
    res.status(201).json({ message: 'CPMK berhasil dibuat (Mapping MK ke CPL)', data: cpmk });
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat/memperbarui CPMK', error: error.message });
  }
};

// ==========================================
// FITUR UPDATE & DELETE (CRUD PENUH)
// ==========================================

// --- Update & Delete CPL ---
exports.updateCPL = async (req, res) => {
  const { id } = req.params;
  const { code, description } = req.body;
  try {
    const updated = await prisma.cPL.update({
      where: { id: parseInt(id) },
      data: { code, description }
    });
    res.json({ message: 'CPL berhasil diperbarui', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui CPL', error: error.message });
  }
};

exports.deleteCPL = async (req, res) => {
  const { id } = req.params;
  try {
    // Karena sekarang M:N, menghapus CPL tidak boleh menghapus CPMK karena CPMK milik MataKuliah.
    // Prisma secara otomatis akan menghapus relasi di tabel junction M:N.
    await prisma.cPL.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'CPL berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus CPL', error: error.message });
  }
};

// --- Update & Delete Mata Kuliah ---
exports.updateMataKuliah = async (req, res) => {
  const { id } = req.params;
  const { code, name, credits, description } = req.body;
  try {
    const updated = await prisma.mataKuliah.update({
      where: { id: parseInt(id) },
      data: { code, name, credits: parseInt(credits), description }
    });
    res.json({ message: 'Mata Kuliah berhasil diperbarui', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui Mata Kuliah', error: error.message });
  }
};

exports.deleteMataKuliah = async (req, res) => {
  const { id } = req.params;
  try {
    // Kaskade manual
    const cpmks = await prisma.cPMK.findMany({ where: { mataKuliahId: parseInt(id) } });
    const cpmkIds = cpmks.map(c => c.id);
    
    await prisma.subCPMK.deleteMany({ where: { cpmkId: { in: cpmkIds } } });
    await prisma.cPMK.deleteMany({ where: { mataKuliahId: parseInt(id) } });
    await prisma.mataKuliah.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Mata Kuliah beserta CPMK terkait berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus Mata Kuliah', error: error.message });
  }
};

// --- Delete CPMK ---
exports.deleteCPMK = async (req, res) => {
  const { id } = req.params;
  try {
    // Hapus cascade sub-cpmk terlebih dahulu
    await prisma.subCPMK.deleteMany({ where: { cpmkId: parseInt(id) } });
    await prisma.cPMK.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'CPMK berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus CPMK', error: error.message });
  }
};

// --- Sub-CPMK ---
exports.createSubCPMK = async (req, res) => {
  const { code, description, weight, cpmkId } = req.body;
  if (!code || !cpmkId || weight === undefined) return res.status(400).json({ message: 'Code, CPMK ID, dan Bobot (weight) wajib diisi' });

  try {
    const sub = await prisma.subCPMK.create({
      data: {
        code,
        description: description || '',
        weight: parseFloat(weight),
        cpmkId: parseInt(cpmkId)
      }
    });
    res.status(201).json({ message: 'Sub-CPMK berhasil dibuat', data: sub });
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat Sub-CPMK', error: error.message });
  }
};

exports.updateSubCPMK = async (req, res) => {
  const { id } = req.params;
  const { code, description, weight } = req.body;
  try {
    const updated = await prisma.subCPMK.update({
      where: { id: parseInt(id) },
      data: { code, description, weight: parseFloat(weight) }
    });
    res.json({ message: 'Sub-CPMK berhasil diperbarui', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui Sub-CPMK', error: error.message });
  }
};

exports.deleteSubCPMK = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.subCPMK.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Sub-CPMK berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus Sub-CPMK', error: error.message });
  }
};
