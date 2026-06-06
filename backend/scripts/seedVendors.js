require('dotenv').config();
const mongoose = require('mongoose');

async function seedVendors() {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const existing = await db.collection('vendors').countDocuments();
  if (existing > 0) {
    console.log(`⚠️  ${existing} vendors already exist — skipping vendor seed`);
  } else {
    const vendors = [
      { vendorName: 'TechCorp Solutions', category: 'IT Hardware', gstNumber: '22AAAAA0000A1Z5', contactPerson: 'Raj Kumar', email: 'raj@techcorp.com', phone: '+91 9876543210', address: 'Mumbai, Maharashtra', rating: 4.5, status: 'active', totalOrders: 0, totalValue: 0, createdAt: new Date(), updatedAt: new Date() },
      { vendorName: 'Office Supplies Ltd', category: 'Stationery', gstNumber: '22BBBBB0000B1Z5', contactPerson: 'Priya Shah', email: 'priya@officesupplies.com', phone: '+91 9876543211', address: 'Delhi, India', rating: 4.0, status: 'active', totalOrders: 0, totalValue: 0, createdAt: new Date(), updatedAt: new Date() },
      { vendorName: 'Furniture World', category: 'Furniture', gstNumber: '22CCCCC0000C1Z5', contactPerson: 'Amit Singh', email: 'amit@furnitureworld.com', phone: '+91 9876543212', address: 'Bengaluru, Karnataka', rating: 3.5, status: 'active', totalOrders: 0, totalValue: 0, createdAt: new Date(), updatedAt: new Date() },
      { vendorName: 'LogiFast Couriers', category: 'Logistics', gstNumber: '22DDDDD0000D1Z5', contactPerson: 'Sara Mehta', email: 'sara@logifast.com', phone: '+91 9876543213', address: 'Ahmedabad, Gujarat', rating: 4.2, status: 'active', totalOrders: 0, totalValue: 0, createdAt: new Date(), updatedAt: new Date() },
      { vendorName: 'SoftPro Systems', category: 'Software', gstNumber: '22EEEEE0000E1Z5', contactPerson: 'Neha Gupta', email: 'neha@softpro.com', phone: '+91 9876543214', address: 'Pune, Maharashtra', rating: 4.8, status: 'active', totalOrders: 0, totalValue: 0, createdAt: new Date(), updatedAt: new Date() },
    ];
    const result = await db.collection('vendors').insertMany(vendors);
    console.log('✅ Created', result.insertedCount, 'demo vendors');
  }

  // Publish all draft RFQs
  const rfqResult = await db.collection('rfqs').updateMany(
    { status: 'draft' },
    { $set: { status: 'published' } }
  );
  console.log('✅ Published', rfqResult.modifiedCount, 'draft RFQs');

  console.log('\n✅ Done! Now you can submit quotations.');
  await mongoose.disconnect();
  process.exit(0);
}

seedVendors().catch(e => { console.error(e); process.exit(1); });
