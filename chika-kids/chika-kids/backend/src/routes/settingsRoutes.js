const express = require("express");
const multer = require("multer");

const {
    getSettings,
    updateSettings,
    resetSettings,
    uploadSettingsImage
} = require("../controllers/settingsController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* =====================================================
   MULTER
   الصورة تحفظ مؤقتاً في الذاكرة
   ثم ترفع إلى Cloudinary
===================================================== */

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error("نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WEBP.")
            );
        }

        cb(null, true);
    }
});

/* =====================================================
   GET
   الإعدادات يمكن قراءتها من الصفحة الرئيسية
===================================================== */

router.get("/", getSettings);

/* =====================================================
   UPLOAD IMAGE
===================================================== */

router.post(
    "/upload-image",
    authMiddleware,
    upload.single("image"),
    uploadSettingsImage
);

/* =====================================================
   UPDATE
===================================================== */

router.put("/", authMiddleware, updateSettings);

// تحديث ألوان المظهر فقط (يلفها تحت { theme } لتتوافق مع updateSettings)
router.put(
    "/theme",
    authMiddleware,
    (req, res, next) => {
        req.body = { theme: req.body?.theme ?? req.body };
        return updateSettings(req, res, next);
    }
);

// تحديث إعدادات البريد فقط (يلفها تحت { emailSettings } لتتوافق مع updateSettings)
router.put(
    "/email",
    authMiddleware,
    (req, res, next) => {
        req.body = { emailSettings: req.body?.emailSettings ?? req.body };
        return updateSettings(req, res, next);
    }
);

/* =====================================================
   RESET
===================================================== */

router.post("/reset", authMiddleware, resetSettings);

/* =====================================================
   MULTER ERRORS
===================================================== */

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "حجم الصورة يجب ألا يتجاوز 5MB."
            });
        }

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "فشل رفع الصورة."
        });
    }

    next();
});

module.exports = router;