const express = require('express');
const router = express.Router();
const curriculumController = require('../controllers/curriculumController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { requireRoles } = require('../middlewares/rbac');

router.use(verifyToken);

router.get('/', curriculumController.getAllCPL);
router.post('/', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.createCPL);
router.put('/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.updateCPL);
router.delete('/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.deleteCPL);

router.get('/mk', curriculumController.getAllMataKuliah);
router.post('/mk', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.createMataKuliah);
router.put('/mk/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.updateMataKuliah);
router.delete('/mk/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.deleteMataKuliah);

router.post('/cpmk', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.createCPMK);
router.delete('/cpmk/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.deleteCPMK);

router.post('/subcpmk', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.createSubCPMK);
router.put('/subcpmk/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.updateSubCPMK);
router.delete('/subcpmk/:id', requireRoles(['ADMIN', 'DEKANAT']), curriculumController.deleteSubCPMK);

module.exports = router;
