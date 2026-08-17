const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { requireRoles } = require('../middlewares/rbac');

router.use(verifyToken);

router.post('/', requireRoles(['ADMIN', 'DOSEN']), gradeController.submitGrade);

module.exports = router;
