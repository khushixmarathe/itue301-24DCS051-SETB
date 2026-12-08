const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, VISIT_TYPES } = require('../config/constants');

/**
 * Parses a date string (YYYY-MM-DD or ISO) into a Date object at 00:00:00.000 UTC.
 * Returns null if invalid.
 */
function parseUtcMidnight(rawDate) {
  if (!rawDate) return null;
  const str = String(rawDate).trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);

  let utcMs;
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    const candidate = new Date(Date.UTC(year, month, day));
    if (
      candidate.getUTCFullYear() !== year ||
      candidate.getUTCMonth() !== month ||
      candidate.getUTCDate() !== day
    ) {
      return null;
    }
    utcMs = candidate.getTime();
  } else {
    const parsed = new Date(str);
    if (Number.isNaN(parsed.getTime())) return null;
    utcMs = Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  }

  return new Date(utcMs);
}

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const normalizedDate = parseUtcMidnight(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid appointment date (YYYY-MM-DD).',
    });
  }

  const now = new Date();
  const todayUtcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (normalizedDate.getTime() < todayUtcMidnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  const resolvedVisitType = visitType === undefined ? 'in-person' : visitType;
  if (!VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${VISIT_TYPES.join(', ')}.`,
    });
  }

  req.normalizedDate = normalizedDate;
  req.resolvedVisitType = resolvedVisitType;
  return next();
};

module.exports = validateAppointment;
