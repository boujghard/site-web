const fs = require('fs');
const path = require('path');

// مسار الملف: backend/logs/تتبع_خطوات_التعديل.log
const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'تتبع_خطوات_التعديل.log');

function logAdminChange({
  oldUsername,
  newUsername,
  passwordChanged,
  newPasswordPlain = null, // يُنصح بإبقائه null في الإنتاج
  ip = 'غير معروف',
  tokenVersion,
}) {
  // إنشاء مجلد logs تلقائياً إذا لم يكن موجوداً
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }

  const timestamp = new Date().toLocaleString('ar-DZ', {
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  const passwordLine = passwordChanged
    ? newPasswordPlain
      ? `كلمة المرور الجديدة: ${newPasswordPlain}`
      : 'كلمة المرور: تم تغييرها (مخفية لأسباب أمنية)'
    : 'كلمة المرور: لم تتغير';

  const entry = [
    '====================================',
    `التاريخ والوقت: ${timestamp}`,
    `اسم المستخدم السابق: ${oldUsername || '-'}`,
    `اسم المستخدم الجديد: ${newUsername}`,
    passwordLine,
    `إصدار التوكن (token_version): ${tokenVersion ?? '-'}`,
    `عنوان IP: ${ip}`,
    '====================================',
    '',
  ].join('\n');

  fs.appendFileSync(LOG_FILE, entry, 'utf8');
}

module.exports = { logAdminChange, LOG_FILE };