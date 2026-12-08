require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Aarav Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Mehta',
    specialization: 'General Medicine',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Ananya Verma',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Nair',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seedDatabase() {
  await connectDB();

  // Seed doctors only if collection is empty, or refresh seed doctors cleanly
  const existingDoctors = await Doctor.countDocuments();
  if (existingDoctors === 0) {
    await Doctor.insertMany(SEED_DOCTORS);
    console.log(`[SEED] Inserted ${SEED_DOCTORS.length} doctors (including 1 unavailable).`);
  } else {
    console.log(`[SEED] Doctors collection already has ${existingDoctors} records. Skipping doctor insert.`);
  }

  // Ensure a seeded doctor login account exists (Task 3 hint: role 'doctor' set directly in DB)
  const doctorEmail = 'doctor@medislot.in';
  const existingDocUser = await User.findOne({ email: doctorEmail });
  if (!existingDocUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Priya Patel',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('[SEED] Created doctor account: doctor@medislot.in / Doctor@123');
  } else {
    console.log('[SEED] Doctor account already exists.');
  }

  // Ensure a seeded patient account exists for quick testing
  const patientEmail = 'khushi@medislot.in';
  const existingPatient = await User.findOne({ email: patientEmail });
  if (!existingPatient) {
    const hashedPassword = await bcrypt.hash('Patient@123', 10);
    await User.create({
      name: 'Khushi Marathe',
      email: patientEmail,
      password: hashedPassword,
      phone: '9825012345',
      role: 'patient',
    });
    console.log('[SEED] Created patient account: khushi@medislot.in / Patient@123');
  } else {
    console.log('[SEED] Patient account already exists.');
  }

  await mongoose.disconnect();
  console.log('[SEED] Completed successfully.');
}

seedDatabase().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
