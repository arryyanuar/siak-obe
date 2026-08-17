const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_sementara_untuk_prototype';

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }

  const user = await prisma.user.findUnique({
    where: { username },
    include: { role: true },
  });

  if (!user) {
    return res.status(401).json({ message: 'Username atau password salah' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Username atau password salah' });
  }

  // Generate JWT Payload
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role.name,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

  return res.json({
    message: 'Login berhasil',
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role.name,
    },
  });
};
