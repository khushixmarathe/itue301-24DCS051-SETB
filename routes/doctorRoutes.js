const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const cache = require('../utils/cache');
const { DOCTORS_CACHE_KEY } = require('../config/constants');

const router = express.Router();

// GET /api/v1/doctors (Public - cached for 60s with X-Cache header)
router.get('/', async (_req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        data: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/doctors/:id (Doctor only - toggle isAvailable and invalidate cache)
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (req.body && typeof req.body.isAvailable === 'boolean') {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();

    // Invalidate doctor list cache so next GET /doctors fetches fresh availability
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Doctor availability updated to ${doctor.isAvailable ? 'available' : 'unavailable'}.`,
      data: doctor,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
