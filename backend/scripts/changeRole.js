require('dotenv').config();
const mongoose = require('mongoose');

// Usage: node scripts/changeRole.js <email> <role>
// Roles: admin | procurement_officer | manager | vendor

async function changeRole() {
  const email = process.argv[2];
  const role  = process.argv[3];

  const validRoles = ['admin', 'procurement_officer', 'manager', 'vendor'];

  if (!email || !role) {
    console.log('Usage: node scripts/changeRole.js <email> <newRole>');
    console.log('Roles:  admin | procurement_officer | manager | vendor');
    process.exit(1);
  }
  if (!validRoles.includes(role)) {
    console.log(`Invalid role "${role}". Use: ${validRoles.join(' | ')}`);
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const result = await db.collection('users').updateOne(
    { email: email.toLowerCase() },
    { $set: { role } }
  );

  if (result.matchedCount === 0) {
    console.log(`❌ No user found with email: ${email}`);
  } else {
    console.log(`✅ Role updated: ${email} → ${role}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

changeRole().catch(e => { console.error(e); process.exit(1); });
