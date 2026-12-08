const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const formatDateDDMMYYYY = (dateValue) => {
  const d = new Date(dateValue);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

// Register listener once when required at server startup
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate = date ? formatDateDDMMYYYY(date) : 'N/A';
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Dispatching SMS reminder for ${appointmentNo} (${doctorName} on ${formattedDate} at ${timeSlot})`
    );

    // Simulate 2-second external SMS gateway call asynchronously
    await delay(2000);

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    // Never allow background listener failures to crash the Express server
    console.error(`[REMINDER] error | ${new Date().toISOString()} |`, err.message);
  }
});

appointmentEvents.on('error', (err) => {
  console.error('[REMINDER] EventEmitter error:', err.message);
});
