const express = require('express');
const router = express.Router();
const controller = require('../controllers/DoctorScheduleController');
const auth = require('../middleware/auth');

// GET /api/doctor-schedule?email=...&weekStart=YYYY-MM-DD
router.get('/', auth.verifyToken, controller.getSchedule);

// POST /api/doctor-schedule - body: { email, weekStart, entries }
router.post('/', auth.verifyToken, controller.createOrUpdateSchedule);

// PUT /api/doctor-schedule - replace existing schedule by deleting then inserting
router.put('/', auth.verifyToken, controller.createOrUpdateSchedule);

module.exports = router;
