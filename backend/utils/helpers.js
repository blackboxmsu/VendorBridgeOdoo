const { ActivityLog, Notification } = require('../models');

exports.logActivity = async ({ user, action, module, details, entityId, ip }) => {
  try {
    await ActivityLog.create({ user, action, module, details, entityId, ip });
    if (global.io) global.io.to(user?.toString()).emit('activity', { action, module });
  } catch (err) {
    console.error('Log error:', err.message);
  }
};

exports.createNotification = async ({ user, title, message, type, link }) => {
  try {
    const notif = await Notification.create({ user, title, message, type, link });
    if (global.io) global.io.to(user?.toString()).emit('notification', notif);
    return notif;
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};
