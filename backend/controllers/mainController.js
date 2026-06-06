const { User, Vendor, RFQ, Quotation, Approval, PurchaseOrder, Invoice, Notification, ActivityLog } = require('../models');
const { logActivity, createNotification } = require('../utils/helpers');
const { sendRFQInvitation, sendInvoiceEmail } = require('../utils/email');
const { generatePOPDF, generateInvoicePDF } = require('../utils/pdf');

// ─── USERS ────────────────────────────────────────────────────────────────────
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, data: users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json({ success: true, data: user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── VENDORS ──────────────────────────────────────────────────────────────────
exports.getVendors = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, category } = req.query;
    const query = {};
    if (search) query.$or = [{ vendorName: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }, { gstNumber: new RegExp(search, 'i') }];
    if (status) query.status = status;
    if (category) query.category = category;
    const total = await Vendor.countDocuments(query);
    const vendors = await Vendor.find(query).skip((page - 1) * limit).limit(+limit).sort('-createdAt');
    res.json({ success: true, data: vendors, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createVendor = async (req, res) => {
  try {
    const vendor = await Vendor.create(req.body);
    await logActivity({ user: req.user._id, action: 'Vendor Added', module: 'Vendors', entityId: vendor._id, details: vendor.vendorName });
    res.status(201).json({ success: true, data: vendor });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.json({ success: true, data: vendor });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: vendor });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteVendor = async (req, res) => {
  try {
    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Vendor deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── RFQs ─────────────────────────────────────────────────────────────────────
exports.getRFQs = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (req.user.role === 'vendor') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      if (vendor) query.assignedVendors = vendor._id;
    }
    const total = await RFQ.countDocuments(query);
    const rfqs = await RFQ.find(query)
      .populate('assignedVendors', 'vendorName email category')
      .populate('createdBy', 'firstName lastName')
      .skip((page - 1) * limit).limit(+limit).sort('-createdAt');
    res.json({ success: true, data: rfqs, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createRFQ = async (req, res) => {
  try {
    const rfq = await RFQ.create({ ...req.body, createdBy: req.user._id });
    if (req.body.status === 'published' && req.body.assignedVendors?.length) {
      const vendors = await Vendor.find({ _id: { $in: req.body.assignedVendors } });
      vendors.forEach(v => sendRFQInvitation(v.email, rfq).catch(console.error));
    }
    await logActivity({ user: req.user._id, action: 'RFQ Created', module: 'RFQ', entityId: rfq._id, details: rfq.title });
    res.status(201).json({ success: true, data: rfq });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getRFQ = async (req, res) => {
  try {
    const rfq = await RFQ.findById(req.params.id).populate('assignedVendors').populate('createdBy', 'firstName lastName');
    if (!rfq) return res.status(404).json({ success: false, message: 'RFQ not found' });
    res.json({ success: true, data: rfq });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateRFQ = async (req, res) => {
  try {
    const rfq = await RFQ.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: rfq });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteRFQ = async (req, res) => {
  try {
    await RFQ.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'RFQ deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── QUOTATIONS ───────────────────────────────────────────────────────────────
exports.getQuotations = async (req, res) => {
  try {
    const { rfqId } = req.query;
    const query = rfqId ? { rfq: rfqId } : {};
    if (req.user.role === 'vendor') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      if (vendor) query.vendor = vendor._id;
    }
    const quotations = await Quotation.find(query)
      .populate('vendor', 'vendorName email rating')
      .populate('rfq', 'title rfqNumber');
    if (rfqId && quotations.length) {
      const min = Math.min(...quotations.map(q => q.grandTotal));
      quotations.forEach(q => q.isLowest = q.grandTotal === min);
    }
    res.json({ success: true, data: quotations });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createQuotation = async (req, res) => {
  try {
    const { rfq, vendor, items, deliveryDays, paymentTerms, notes, status } = req.body;
    let subtotal = 0, totalTax = 0;
    const processedItems = (items || []).map(item => {
      const sub = item.quantity * item.unitPrice;
      const tax = sub * (item.taxPercent / 100);
      subtotal += sub; totalTax += tax;
      return { ...item, subtotal: sub, taxAmount: tax, total: sub + tax };
    });
    const quotation = await Quotation.create({
      rfq, vendor, submittedBy: req.user._id, items: processedItems,
      deliveryDays, paymentTerms, notes, subtotal, totalTax, grandTotal: subtotal + totalTax, status
    });
    await logActivity({ user: req.user._id, action: 'Quotation Submitted', module: 'Quotations', entityId: quotation._id });
    res.status(201).json({ success: true, data: quotation });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateQuotation = async (req, res) => {
  try {
    const { items } = req.body;
    let subtotal = 0, totalTax = 0;
    const processedItems = (items || []).map(item => {
      const sub = item.quantity * item.unitPrice;
      const tax = sub * (item.taxPercent / 100);
      subtotal += sub; totalTax += tax;
      return { ...item, subtotal: sub, taxAmount: tax, total: sub + tax };
    });
    const quotation = await Quotation.findByIdAndUpdate(req.params.id,
      { ...req.body, items: processedItems, subtotal, totalTax, grandTotal: subtotal + totalTax }, { new: true });
    res.json({ success: true, data: quotation });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── APPROVALS ────────────────────────────────────────────────────────────────
exports.getApprovals = async (req, res) => {
  try {
    const approvals = await Approval.find()
      .populate('rfq', 'title rfqNumber')
      .populate('vendor', 'vendorName')
      .populate('quotation', 'grandTotal deliveryDays')
      .populate('createdBy', 'firstName lastName')
      .populate('stages.reviewer', 'firstName lastName')
      .sort('-createdAt');
    res.json({ success: true, data: approvals });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createApproval = async (req, res) => {
  try {
    const approval = await Approval.create({
      ...req.body, createdBy: req.user._id,
      stages: [
        { stage: 'submitted', status: 'approved', reviewer: req.user._id, actionAt: new Date() },
        { stage: 'l1_review', status: 'pending' },
        { stage: 'l2_approval', status: 'pending' }
      ]
    });
    await logActivity({ user: req.user._id, action: 'Approval Initiated', module: 'Approvals', entityId: approval._id });
    res.status(201).json({ success: true, data: approval });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.approveStage = async (req, res) => {
  try {
    const { stage, status, remarks } = req.body;
    const approval = await Approval.findById(req.params.id);
    if (!approval) return res.status(404).json({ success: false, message: 'Approval not found' });

    const stageIdx = approval.stages.findIndex(s => s.stage === stage);
    if (stageIdx > -1) {
      approval.stages[stageIdx].status = status;
      approval.stages[stageIdx].reviewer = req.user._id;
      approval.stages[stageIdx].remarks = remarks;
      approval.stages[stageIdx].actionAt = new Date();
    }

    const stageOrder = ['submitted', 'l1_review', 'l2_approval', 'generate_po'];
    const curIdx = stageOrder.indexOf(stage);
    if (status === 'approved') {
      if (curIdx + 1 < stageOrder.length) approval.currentStage = stageOrder[curIdx + 1];
      else { approval.status = 'approved'; approval.currentStage = 'generate_po'; }
    } else if (status === 'rejected') {
      approval.status = 'rejected';
    }
    await approval.save();
    await logActivity({ user: req.user._id, action: `Approval Stage ${status}`, module: 'Approvals', entityId: approval._id, details: `Stage: ${stage}` });
    res.json({ success: true, data: approval });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── PURCHASE ORDERS ──────────────────────────────────────────────────────────
exports.getPOs = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find()
      .populate('vendor', 'vendorName email address gstNumber')
      .populate('rfq', 'title rfqNumber')
      .populate('createdBy', 'firstName lastName')
      .sort('-createdAt');
    res.json({ success: true, data: pos });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createPO = async (req, res) => {
  try {
    const po = await PurchaseOrder.create({ ...req.body, createdBy: req.user._id });
    await Vendor.findByIdAndUpdate(po.vendor, { $inc: { totalOrders: 1, totalValue: po.grandTotal } });
    // Mark approval as PO generated
    if (req.body.approval) {
      await Approval.findByIdAndUpdate(req.body.approval, { currentStage: 'generate_po', status: 'approved' });
    }
    await logActivity({ user: req.user._id, action: 'PO Generated', module: 'PurchaseOrders', entityId: po._id, details: po.poNumber });
    res.status(201).json({ success: true, data: po });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getPO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id)
      .populate('vendor').populate('rfq', 'title rfqNumber').populate('createdBy', 'firstName lastName');
    if (!po) return res.status(404).json({ success: false, message: 'PO not found' });
    res.json({ success: true, data: po });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updatePO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: po });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.downloadPO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id).populate('vendor');
    if (!po) return res.status(404).json({ success: false, message: 'PO not found' });
    generatePOPDF(po, res);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── INVOICES ─────────────────────────────────────────────────────────────────
exports.getInvoices = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const invoices = await Invoice.find(query)
      .populate('vendor', 'vendorName email gstNumber address')
      .populate('purchaseOrder', 'poNumber')
      .populate('createdBy', 'firstName lastName')
      .sort('-createdAt');
    res.json({ success: true, data: invoices });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.create({ ...req.body, createdBy: req.user._id });
    await logActivity({ user: req.user._id, action: 'Invoice Generated', module: 'Invoices', entityId: invoice._id, details: invoice.invoiceNumber });
    res.status(201).json({ success: true, data: invoice });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('vendor').populate('purchaseOrder');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: invoice });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.downloadInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('vendor');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    generateInvoicePDF(invoice, res);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.emailInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('vendor');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    await sendInvoiceEmail(invoice.vendor.email, invoice);
    res.json({ success: true, message: 'Invoice emailed successfully' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
exports.getNotifications = async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
    const unread = await Notification.countDocuments({ user: req.user._id, read: false });
    res.json({ success: true, data: notifs, unread });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.markNotifRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id }, { read: true });
    res.json({ success: true, message: 'All marked read' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── ACTIVITY LOGS ────────────────────────────────────────────────────────────
exports.getActivityLogs = async (req, res) => {
  try {
    const { module, limit = 100 } = req.query;
    const query = module ? { module } : {};
    const logs = await ActivityLog.find(query)
      .populate('user', 'firstName lastName email role')
      .sort('-createdAt').limit(+limit);
    res.json({ success: true, data: logs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [activeRFQs, pendingApprovals, monthlyPOs, overdueInvoices, activeVendors] = await Promise.all([
      RFQ.countDocuments({ status: 'published' }),
      Approval.countDocuments({ status: 'pending' }),
      PurchaseOrder.countDocuments({ createdAt: { $gte: monthStart } }),
      Invoice.countDocuments({ status: 'overdue' }),
      Vendor.countDocuments({ status: 'active' }),
    ]);

    const recentPOs = await PurchaseOrder.find().populate('vendor', 'vendorName').sort('-createdAt').limit(5);
    const recentLogs = await ActivityLog.find().populate('user', 'firstName lastName').sort('-createdAt').limit(10);

    // Spending trend last 6 months
    const spendingTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const agg = await PurchaseOrder.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: '$grandTotal' } } }
      ]);
      spendingTrend.push({ month: start.toLocaleString('default', { month: 'short' }), amount: agg[0]?.total || 0 });
    }

    const vendorPerf = await PurchaseOrder.aggregate([
      { $group: { _id: '$vendor', totalOrders: { $sum: 1 }, totalValue: { $sum: '$grandTotal' } } },
      { $lookup: { from: 'vendors', localField: '_id', foreignField: '_id', as: 'vendor' } },
      { $unwind: '$vendor' },
      { $project: { name: '$vendor.vendorName', totalOrders: 1, totalValue: 1 } },
      { $sort: { totalValue: -1 } }, { $limit: 5 }
    ]);

    res.json({ success: true, data: { activeRFQs, pendingApprovals, monthlyPOs, overdueInvoices, activeVendors, recentPOs, recentLogs, spendingTrend, vendorPerf } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ─── REPORTS ──────────────────────────────────────────────────────────────────
exports.getReports = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) dateFilter.$lte = new Date(to);
    const match = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};

    const [vendorPerf, spendByCategory, invoiceStatus, monthlyTrend, totalSpend, poFulfillment] = await Promise.all([
      Vendor.find().select('vendorName rating totalOrders totalValue status category').sort('-totalValue').limit(10),
      PurchaseOrder.aggregate([
        { $match: match },
        { $lookup: { from: 'vendors', localField: 'vendor', foreignField: '_id', as: 'vendorData' } },
        { $unwind: '$vendorData' },
        { $group: { _id: '$vendorData.category', total: { $sum: '$grandTotal' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } }
      ]),
      Invoice.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$grandTotal' } } }]),
      PurchaseOrder.aggregate([
        { $match: match },
        { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } }, { $limit: 12 }
      ]),
      PurchaseOrder.aggregate([{ $group: { _id: null, total: { $sum: '$grandTotal' } } }]),
      PurchaseOrder.countDocuments({ status: 'delivered' }).then(d => PurchaseOrder.countDocuments().then(t => t > 0 ? Math.round((d / t) * 100) : 0)),
    ]);

    res.json({
      success: true,
      data: { vendorPerf, spendByCategory, invoiceStatus, monthlyTrend, totalSpend: totalSpend[0]?.total || 0, poFulfillment }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
