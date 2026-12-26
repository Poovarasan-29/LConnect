import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import User from '../models/User.js';
import { ACCOUNT_STATUS, ROLES, TERMS_VERSION } from '../constants/index.js';

dotenv.config();

const seedAdmin = async () => {
  const fullName = (process.env.SEED_ADMIN_NAME || 'Platform Admin').trim();
  const email = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || '';

  const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~]{8,16}$/;
  if (!email || !passwordPattern.test(password)) {
    throw new Error(
      'Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD containing 8–16 characters, a letter, a number, and a special character.'
    );
  }

  await connectDatabase();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin account already exists for ${email}. No changes made.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await User.create({
    fullName,
    email,
    passwordHash,
    role: ROLES.ADMIN,
    status: ACCOUNT_STATUS.ACTIVE,
    termsVersion: TERMS_VERSION,
    termsAcceptedAt: new Date(),
  });

  console.log(`Seeded admin account successfully: ${email}`);
};

seedAdmin()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
