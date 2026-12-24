const nodemailer = require("nodemailer");
const SiteSettings = require("../models/SiteSettings");

function normalizeEmail(value) {
    return typeof value === "string" ? value.trim() : "";
}

async function resolveMailConfig() {
    let savedSettings = {};

    try {
        const row = await SiteSettings.get();
        savedSettings = row?.settings || {};
    } catch (error) {
        console.error("mailer SiteSettings fallback to env:", error.message);
    }

    const emailSettings = savedSettings.emailSettings || {};

    const user =
        normalizeEmail(emailSettings.emailUser) ||
        normalizeEmail(process.env.EMAIL_USER);

    const rawPass =
        normalizeEmail(emailSettings.emailPass) ||
        normalizeEmail(process.env.EMAIL_PASS);

    const pass = rawPass.replace(/\s+/g, "");

    const receiver =
        normalizeEmail(emailSettings.orderReceiverEmail) ||
        normalizeEmail(process.env.ORDER_RECEIVER_EMAIL) ||
        user;

    const storeName =
        normalizeEmail(savedSettings.store?.name) ||
        normalizeEmail(savedSettings.navbar?.brand) ||
        normalizeEmail(savedSettings.header?.brand) ||
        "متجري";

    return { user, pass, receiver, storeName };
}

function createTransporter(user, pass) {
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: { user, pass },
        tls: {
            rejectUnauthorized: false
        }
    });
}

async function sendOrderEmail(order) {
    const {
        customerName,
        phone,
        wilaya,
        address,
        notes,
        items = [],
        totalPrice
    } = order;

    const { user, pass, receiver, storeName } = await resolveMailConfig();

    if (!user || !pass || !receiver) {
        throw new Error("إعدادات البريد الإلكتروني غير مكتملة (EMAIL_USER / EMAIL_PASS / ORDER_RECEIVER_EMAIL)");
    }

    const transporter = createTransporter(user, pass);

    const itemsHtml = items.length
        ? items.map(item => `
            <tr>
                <td style="padding:8px; border:1px solid #ddd;">${item.name || "منتج"}</td>
                <td style="padding:8px; border:1px solid #ddd; text-align:center;">${item.quantity || 1}</td>
                <td style="padding:8px; border:1px solid #ddd; text-align:center;">${item.price || "-"} دج</td>
            </tr>
        `).join("")
        : `<tr><td colspan="3" style="padding:8px; border:1px solid #ddd;">لا توجد تفاصيل منتجات</td></tr>`;

    return transporter.sendMail({
        from: `"${storeName} - طلب جديد" <${user}>`,
        to: receiver,
        subject: `طلبية جديدة من: ${customerName} (${wilaya})`,
        html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.8; color: #222;">
                <h2 style="color: #ce6688;">تم استلام طلبية جديدة</h2>
                <p><strong>الاسم الكامل:</strong> ${customerName}</p>
                <p><strong>رقم الهاتف:</strong> ${phone}</p>
                <p><strong>الولاية:</strong> ${wilaya}</p>
                <p><strong>العنوان:</strong> ${address || "غير محدد"}</p>
                <p><strong>ملاحظات:</strong> ${notes || "لا توجد"}</p>
                <table style="width:100%; border-collapse: collapse; margin-top: 10px;">
                    <thead>
                        <tr style="background: #f7eee9;">
                            <th style="padding:8px; border:1px solid #ddd;">المنتج</th>
                            <th style="padding:8px; border:1px solid #ddd;">الكمية</th>
                            <th style="padding:8px; border:1px solid #ddd;">السعر</th>
                        </tr>
                    </thead>
                    <tbody>${itemsHtml}</tbody>
                </table>
                <h3 style="margin-top: 15px;">الإجمالي: ${totalPrice || "-"} دج</h3>
            </div>
        `
    });
}

async function sendAdminCredentialsUpdatedEmail({
    to,
    oldUsername,
    newUsername,
    passwordChanged,
    tokenVersion,
    changedAt = new Date(),
    ip = "غير معروف",
    newPasswordPlain = null
}) {
    const { user, pass, receiver, storeName } = await resolveMailConfig();
    const targetEmail =
        normalizeEmail(to) ||
        normalizeEmail(process.env.ADMIN_ALERT_EMAIL) ||
        receiver;

    if (!user || !pass || !targetEmail) {
        throw new Error("إعدادات البريد الإلكتروني غير مكتملة لإرسال تنبيه تعديل الأدمن");
    }

    const transporter = createTransporter(user, pass);

    const formattedDate = changedAt.toLocaleString("ar-DZ", {
        dateStyle: "full",
        timeStyle: "medium"
    });

    const passwordHtml = passwordChanged
        ? newPasswordPlain
            ? `<li><strong>كلمة المرور الجديدة:</strong> <code>${newPasswordPlain}</code></li>`
            : `<li><strong>حالة كلمة المرور:</strong> تم تغييرها (مخفية لأسباب أمنية)</li>`
        : `<li><strong>حالة كلمة المرور:</strong> لم تتغير</li>`;

    return transporter.sendMail({
        from: `"${storeName} - الأمان" <${user}>`,
        to: targetEmail,
        subject: `تنبيه أمني: تم تعديل بيانات حساب الأدمن - ${storeName}`,
        html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.8; color: #222;">
                <h2 style="color: #0d6efd;">تم تعديل بيانات حساب الأدمن</h2>
                <p>تم تحديث إعدادات حساب المدير في متجر <strong>${storeName}</strong>.</p>
                <ul>
                    <li><strong>اسم المستخدم السابق:</strong> ${oldUsername || "-"}</li>
                    <li><strong>اسم المستخدم الجديد:</strong> ${newUsername}</li>
                    ${passwordHtml}
                    <li><strong>إصدار الجلسة (token_version):</strong> ${tokenVersion ?? "-"}</li>
                    <li><strong>وقت التعديل:</strong> ${formattedDate}</li>
                    <li><strong>عنوان IP:</strong> ${ip}</li>
                </ul>
                <p style="color: #b02a37;">
                    تم إبطال جميع الجلسات القديمة تلقائياً. إذا لم تقم بهذا التعديل، غيّر كلمة المرور فوراً.
                </p>
            </div>
        `
    });
}

module.exports = {
    sendOrderEmail,
    sendAdminCredentialsUpdatedEmail
};