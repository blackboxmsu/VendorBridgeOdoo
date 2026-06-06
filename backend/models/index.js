const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── USER ──────────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  { type: String, required: true, minlength: 6, select: false },
  phone:     { type: String },
  country:   { type: String },
  role:      { type: String, enum: ['admin','procurement_officer','vendor','manager'], default: 'procurement_officer' },
  profileImage: { type: String, default: '' },
  additionalInfo: { type: String },
  isActive:  { type: Boolean, default: true },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
UserSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

// ─── VENDOR ────────────────────────────────────────────────────────────────────
const VendorSchema = new mongoose.Schema({
  vendorName:    { type: String, required: true },
  category:      { type: String, required: true },
  gstNumber:     { type: String },
  contactPerson: { type: String, required: true },
  email:         { type: String, required: true },
  phone:         { type: String, required: true },
  address:       { type: String },
  rating:        { type: Number, default: 0, min: 0, max: 5 },
  status:        { type: String, enum: ['active','pending','blocked'], default: 'pending' },
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  documents:     [{ name: String, url: String }],
  totalOrders:   { type: Number, default: 0 },
  totalValue:    { type: Number, default: 0 },
}, { timestamps: true });

// ─── RFQ ──────────────────────────────────────────────────────────────────────
const RFQSchema = new mongoose.Schema({
  rfqNumber:    { type: String, unique: true },
  title:        { type: String, required: true },
  category:     { type: String, required: true },
  description:  { type: String, required: true },
  quantity:     { type: Number, required: true },
  unit:         { type: String, default: 'pcs' },
  deadline:     { type: Date, required: true },
  status:       { type: String, enum: ['draft','published','closed','awarded'], default: 'draft' },
  attachments:  [{ name: String, url: String }],
  assignedVendors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
  createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes:        { type: String },
}, { timestamps: true });

RFQSchema.pre('save', async function(next) {
  if (!this.rfqNumber) {
    const count = await mongoose.model('RFQ').countDocuments();
    this.rfqNumber = `RFQ-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// ─── QUOTATION ────────────────────────────────────────────────────────────────
const QuotationItemSchema = new mongoose.Schema({
  itemName: String, quantity: Number, unitPrice: Number,
  taxPercent: Number, subtotal: Number, taxAmount: Number, total: Number
});

const QuotationSchema = new mongoose.Schema({
  rfq:          { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ', required: true },
  vendor:       { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  submittedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items:        [QuotationItemSchema],
  deliveryDays: { type: Number },
  paymentTerms: { type: String },
  notes:        { type: String },
  subtotal:     { type: Number, default: 0 },
  totalTax:     { type: Number, default: 0 },
  grandTotal:   { type: Number, default: 0 },
  status:       { type: String, enum: ['draft','submitted','accepted','rejected'], default: 'draft' },
  isLowest:     { type: Boolean, default: false },
}, { timestamps: true });

// ─── APPROVAL ─────────────────────────────────────────────────────────────────
const ApprovalSchema = new mongoose.Schema({
  rfq:       { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ' },
  quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
  vendor:    { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  currentStage: { type: String, enum: ['submitted','l1_review','l2_approval','generate_po'], default: 'submitted' },
  stages: [{
    stage:    String,
    status:   { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    remarks:  String,
    actionAt: Date
  }],
  status:    { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// ─── PURCHASE ORDER ───────────────────────────────────────────────────────────
const POSchema = new mongoose.Schema({
  poNumber:    { type: String, unique: true },
  rfq:         { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ' },
  quotation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
  vendor:      { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  approval:    { type: mongoose.Schema.Types.ObjectId, ref: 'Approval' },
  items:       [QuotationItemSchema],
  subtotal:    { type: Number },
  totalTax:    { type: Number },
  grandTotal:  { type: Number },
  deliveryDate:{ type: Date },
  paymentTerms:{ type: String },
  status:      { type: String, enum: ['issued','delivered','cancelled'], default: 'issued' },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:       { type: String },
}, { timestamps: true });

POSchema.pre('save', async function(next) {
  if (!this.poNumber) {
    const count = await mongoose.model('PurchaseOrder').countDocuments();
    this.poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// ─── INVOICE ──────────────────────────────────────────────────────────────────
const InvoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  purchaseOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  vendor:        { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  invoiceDate:   { type: Date, default: Date.now },
  dueDate:       { type: Date },
  items:         [QuotationItemSchema],
  subtotal:      { type: Number },
  totalTax:      { type: Number },
  grandTotal:    { type: Number },
  status:        { type: String, enum: ['pending','paid','overdue'], default: 'pending' },
  paidAt:        { type: Date },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:         { type: String },
}, { timestamps: true });

InvoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// ─── NOTIFICATION ─────────────────────────────────────────────────────────────
const NotificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  type:    { type: String, enum: ['rfq','quotation','approval','invoice','po','system'], default: 'system' },
  read:    { type: Boolean, default: false },
  link:    { type: String },
}, { timestamps: true });

// ─── ACTIVITY LOG ─────────────────────────────────────────────────────────────
const ActivityLogSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action:   { type: String, required: true },
  module:   { type: String },
  details:  { type: String },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  ip:       { type: String },
}, { timestamps: true });

module.exports = {
  User:          mongoose.model('User', UserSchema),
  Vendor:        mongoose.model('Vendor', VendorSchema),
  RFQ:           mongoose.model('RFQ', RFQSchema),
  Quotation:     mongoose.model('Quotation', QuotationSchema),
  Approval:      mongoose.model('Approval', ApprovalSchema),
  PurchaseOrder: mongoose.model('PurchaseOrder', POSchema),
  Invoice:       mongoose.model('Invoice', InvoiceSchema),
  Notification:  mongoose.model('Notification', NotificationSchema),
  ActivityLog:   mongoose.model('ActivityLog', ActivityLogSchema),
};
