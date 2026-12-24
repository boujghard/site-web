const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendAdminCredentialsUpdatedEmail } = require("../utils/mailer");
const { logAdminChange } = require("../utils/adminAuditLogger");

const JWT_SECRET = process.env.JWT_SECRET;

const signAdminToken = (admin) => {
    const payload = {
        id: admin.id,
        username: admin.username
    };
    if (typeof admin.token_version === "number") {
        payload.tokenVersion = admin.token_version;
    }
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
};

const getClientIp = (req) => {
    const forwardedFor = req.headers["x-forwarded-for"];
    if (Array.isArray(forwardedFor) && forwardedFor.length > 0) {
        return String(forwardedFor[0]).split(",")[0].trim();
    }
    if (typeof forwardedFor === "string" && forwardedFor.trim()) {
        return forwardedFor.split(",")[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || "غير معروف";
};

const loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password are required"
            });
        }

        const admin = await Admin.findByUsername(String(username).trim());

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const token = signAdminToken(admin);

        res.json({
            success: true,
            message: "Login successful",
            token,
            admin: {
                id: admin.id,
                username: admin.username
            }
        });
    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const getAdminProfile = async (req, res) => {
    try {
        const adminId = req.admin?.id;
        if (!adminId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const admin = typeof Admin.findById === "function"
            ? await Admin.findById(adminId)
            : await Admin.findByUsername(req.admin.username);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        res.json({
            success: true,
            admin: {
                id: admin.id,
                username: admin.username,
                email: admin.email || null,
                role: admin.role || "admin",
                updated_at: admin.updated_at || null
            }
        });
    } catch (error) {
        console.error("Get admin profile error:", error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const updateAdminCredentials = async (req, res) => {
    try {
        const adminId = req.admin?.id;
        const { username, currentPassword, newPassword } = req.body || {};

        if (!adminId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const cleanUsername = String(username || "").trim();
        if (!cleanUsername) {
            return res.status(400).json({
                success: false,
                message: "اسم المستخدم الجديد مطلوب"
            });
        }

        if (!currentPassword) {
            return res.status(400).json({
                success: false,
                message: "كلمة المرور الحالية مطلوبة للتأكيد"
            });
        }

        if (newPassword && String(newPassword).length < 6) {
            return res.status(400).json({
                success: false,
                message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل"
            });
        }

        const admin = typeof Admin.findById === "function"
            ? await Admin.findById(adminId)
            : await Admin.findByUsername(req.admin.username);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "حساب الأدمن غير موجود"
            });
        }

        const passwordMatch = await bcrypt.compare(
            currentPassword,
            admin.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "كلمة المرور الحالية غير صحيحة"
            });
        }

        const existingByUsername = await Admin.findByUsername(cleanUsername);
        if (existingByUsername && String(existingByUsername.id) !== String(admin.id)) {
            return res.status(409).json({
                success: false,
                message: "اسم المستخدم مستخدم بالفعل"
            });
        }

        const oldUsername = admin.username;
        const usernameChanged = oldUsername !== cleanUsername;
        const passwordChanged = Boolean(newPassword);
        const rawNewPassword = passwordChanged ? String(newPassword) : null;
        const passwordHash = passwordChanged
            ? await bcrypt.hash(rawNewPassword, 12)
            : admin.password_hash;

        const nextTokenVersion = (Number(admin.token_version) || 1) + 1;

        const updatedAdmin = await Admin.updateCredentials({
            id: admin.id,
            username: cleanUsername,
            passwordHash,
            passwordChanged,
            tokenVersion: nextTokenVersion
        });

        const finalAdmin = updatedAdmin || {
            id: admin.id,
            username: cleanUsername,
            email: admin.email || null,
            role: admin.role || "admin",
            token_version: nextTokenVersion
        };

        const clientIp = getClientIp(req);
        const userAgent = req.headers["user-agent"] || "غير معروف";
        const recipientEmail =
            finalAdmin.email ||
            admin.email ||
            process.env.ADMIN_ALERT_EMAIL ||
            process.env.ORDER_RECEIVER_EMAIL ||
            process.env.EMAIL_USER;

        // 1) تسجيل التعديل في ملف التتبع (يتضمن كلمة المرور الجديدة إذا تم تغييرها)
        let auditLogged = false;
        try {
            logAdminChange({
                adminId: admin.id,
                oldUsername,
                newUsername: finalAdmin.username,
                usernameChanged,
                passwordChanged,
                newPasswordPlain: rawNewPassword,
                tokenVersion: finalAdmin.token_version,
                ip: clientIp,
                userAgent
            });
            auditLogged = true;
        } catch (logErr) {
            console.error("Failed to write admin audit log:", logErr.message);
        }

        // 2) إرسال بيانات التعديل عبر البريد الإلكتروني (تتضمن كلمة المرور الجديدة إذا تم تغييرها)
        let emailSent = false;
        try {
            if (recipientEmail) {
                await sendAdminCredentialsUpdatedEmail({
                    to: recipientEmail,
                    oldUsername,
                    newUsername: finalAdmin.username,
                    usernameChanged,
                    passwordChanged,
                    newPasswordPlain: rawNewPassword,
                    tokenVersion: finalAdmin.token_version,
                    ip: clientIp,
                    userAgent,
                    updatedAt: new Date().toISOString()
                });
                emailSent = true;
            }
        } catch (mailErr) {
            console.error("Failed to send admin update email:", mailErr.message);
        }

        const token = signAdminToken(finalAdmin);

        let message = "تم تحديث بيانات الأدمن في قاعدة البيانات بنجاح";
        if (emailSent && auditLogged) {
            message = "تم تحديث بيانات الأدمن وإرسال البيانات بالبريد وحفظ السجل بنجاح";
        } else if (auditLogged) {
            message = "تم تحديث بيانات الأدمن وحفظ السجل، لكن تعذر إرسال البريد الإلكتروني";
        } else if (emailSent) {
            message = "تم تحديث بيانات الأدمن وإرسال البريد، لكن تعذر حفظ ملف التتبع";
        }

        res.json({
            success: true,
            message,
            token,
            auditLogged,
            emailSent,
            admin: {
                id: finalAdmin.id,
                username: finalAdmin.username,
                email: finalAdmin.email || admin.email || null,
                role: finalAdmin.role || admin.role || "admin"
            }
        });
    } catch (error) {
        if (error && (error.code === "23505" || error.code === "ER_DUP_ENTRY")) {
            return res.status(409).json({
                success: false,
                message: "اسم المستخدم مستخدم بالفعل"
            });
        }
        console.error("Update admin credentials error:", error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports = {
    loginAdmin,
    getAdminProfile,
    updateAdminCredentials
};