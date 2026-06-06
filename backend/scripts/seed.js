require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const UserSchema = new mongoose.Schema({
    firstName: String, lastName: String, email: { type: String, unique: true },
    password: { type: String, select: false }, phone: String, country: String,
    role: { type: String, enum: ['admin','procurement_officer','vendor','manager'], default: 'procurement_officer' },
    profileImage: { type: String, default: '' }, isActive: { type: Boolean, default: true },
  }, { timestamps: true });

  UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
  });

  const User = mongoose.models.User || mongoose.model('User', UserSchema);

  const users = [
    { firstName: 'Admin', lastName: 'VendorBridge', email: 'admin@vendorbridge.com', password: 'password123', role: 'admin', phone: '+91 9876543210', country: 'India' },
    { firstName: 'Ravi', lastName: 'Officer', email: 'officer@vendorbridge.com', password: 'password123', role: 'procurement_officer', phone: '+91 9876543211', country: 'India' },
    { firstName: 'Ankit', lastName: 'Manager', email: 'manager@vendorbridge.com', password: 'password123', role: 'manager', phone: '+91 9876543212', country: 'India' },
    { firstName: 'Vendor', lastName: 'Demo', email: 'vendor@vendorbridge.com', password: 'password123', role: 'vendor', phone: '+91 9876543213', country: 'India' },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`⚠️  User already exists: ${u.email} (role: ${exists.role})`);
    } else {
      const user = new User(u);
      await user.save();
      console.log(`✅ Created: ${u.email} | role: ${u.role} | password: password123`);
    }
  }

  // Fix ALL vendor-role users to procurement_officer if they have no associated vendor record
  // (Users who accidentally registered as vendor)
  const vendorUsers = await User.find({ role: 'vendor' }).where('email').nin(users.map(u => u.email));
  if (vendorUsers.length > 0) {
    console.log(`\n⚠️  Found ${vendorUsers.length} user(s) with 'vendor' role (not demo accounts):`);
    for (const u of vendorUsers) {
      console.log(`   - ${u.email}`);
    }
    console.log('   To change their role, run: node scripts/changeRole.js <email> <role>');
  }

  console.log('\n🎉 Seed complete! Login credentials:');
  console.log('┌─────────────────────────────────────────────────────────┐');
  console.log('│  Email                        │ Password    │ Role       │');
  console.log('├─────────────────────────────────────────────────────────┤');
  console.log('│  admin@vendorbridge.com       │ password123 │ admin      │');
  console.log('│  officer@vendorbridge.com     │ password123 │ officer    │');
  console.log('│  manager@vendorbridge.com     │ password123 │ manager    │');
  console.log('│  vendor@vendorbridge.com      │ password123 │ vendor     │');
  console.log('└─────────────────────────────────────────────────────────┘');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
