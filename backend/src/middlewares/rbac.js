/**
 * Middleware untuk membatasi akses berdasarkan peran pengguna
 * @param {string[]} allowedRoles - Array dari nama-nama peran yang diizinkan (contoh: ['ADMIN', 'DOSEN'])
 */
exports.requireRoles = (allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    
    if (!userRole) {
      return res.status(401).json({ message: 'Akses ditolak. Tidak ada peran yang terdeteksi.' });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: `Akses ditolak. Peran ${userRole} tidak memiliki izin.` });
    }

    next();
  };
};
