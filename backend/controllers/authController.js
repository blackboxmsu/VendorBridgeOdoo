const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { sendPasswordReset } = require('../utils/email');
const { logActivity } = require('../utils/helpers');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, country, role, additionalInfo } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

    // profileImage: cloudinary gives full URL, local multer gives filename
    let profileImage = '';
    if (req.file) {
      profileImage = req.file.path?.startsWith('http')
        ? req.file.path                           // Cloudinary URL
        : `/uploads/${req.file.filename}`;        // Local path
    }

    const user = await User.create({
      firstName, lastName, email, password, phone, country, role, additionalInfo, profileImage
    });
    const token = signToken(user._id);
    await logActivity({ user: user._id, action: 'User Registered', module: 'Auth' });
    res.status(201).json({
      success: true, token,
      data: { _id: user._id, firstName, lastName, email, role, profileImage: user.profileImage }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated' });
    const token = signToken(user._id);
    await logActivity({ user: user._id, action: 'Login', module: 'Auth', ip: req.ip });
    res.json({
      success: true, token,
      data: { _id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role, profileImage: user.profileImage }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ success: false, message: 'No user with that email' });
    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    user.resetPasswordExpire = Date.now() + 3600000;
    await user.save({ validateBeforeSave: false });
    await sendPasswordReset(user.email, token);
    res.json({ success: true, message: 'Reset email sent' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.resetPassword = async (req, res) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ success: false, message: 'Token invalid or expired' });
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    const token = signToken(user._id);
    res.json({ success: true, token });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
