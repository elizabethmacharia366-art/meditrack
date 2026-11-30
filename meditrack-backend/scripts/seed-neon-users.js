require('dotenv').config();
const User = require('../models/User');

const password = process.env.SEED_USER_PASSWORD || 'password123';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || process.env.ADMIN_SECRET;
if (!adminPassword) throw new Error('Set ADMIN_SECRET or SEED_ADMIN_PASSWORD before seeding Neon users.');

const users = [
  ['System Admin', 'admin@meditrack.test', 'admin', adminPassword],
  ['Dr. Aisha', 'aisha@meditrack.test', 'doctor', password],
  ['Dr. Brian', 'brian@meditrack.test', 'doctor', password],
  ['Jane Patient', 'jane@meditrack.test', 'patient', password],
  ['John Patient', 'john@meditrack.test', 'patient', password],
  ['Nurse Faith', 'faith@meditrack.test', 'nurse', password],
  ['Tech Kevin', 'kevin@meditrack.test', 'technician', password],
];
(async () => {
  for (const [name, email, role, userPassword] of users) {
    let user = await User.findOne({ email });
    if (!user) user = new User({ name, email, role, password: userPassword, provider: 'email' });
    else {
      // Make this script idempotent for demos: re-running it restores the
      // documented password even when the account was seeded before.
      user.name = name;
      user.password = userPassword;
    }
    user.status = 'approved'; user.emailVerified = true;
    await user.save();
  }
  console.log('Seeded Neon demo users.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
