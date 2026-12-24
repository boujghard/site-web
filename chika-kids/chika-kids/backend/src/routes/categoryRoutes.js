
const express = require("express");
const multer = require("multer");

const router = express.Router();

const categoryController =
    require("../controllers/categoryController");

const authMiddleware =
    require("../middleware/authMiddleware");

// =====================================================
// MULTER
// تخزين الصور مؤقتاً في الذاكرة
// =====================================================

const storage = multer.memoryStorage();

const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        if (
            file.mimetype &&
            file.mimetype.startsWith("image/")
        ) {
            cb(null, true);
        } else {
            cb(new Error("يسمح برفع ملفات الصور فقط"));
        }
    }
});

// =====================================================
// GET: جميع الفئات
// =====================================================

router.get(
    "/",
    categoryController.getCategories
);

// =====================================================
// GET: الفئات النشطة
// =====================================================

router.get(
    "/active",
    categoryController.getActiveCategories
);

// =====================================================
// GET: جلب فئة بواسطة SLUG
// =====================================================

router.get(
    "/slug/:slug",
    categoryController.getCategoryBySlug
);

// =====================================================
// GET: جلب فئة بواسطة ID
// =====================================================

router.get(
    "/:id",
    categoryController.getCategoryById
);

// =====================================================
// POST: إضافة فئة جديدة
// يتطلب تسجيل دخول الأدمن
// =====================================================

router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    categoryController.createCategory
);

// =====================================================
// PUT: تعديل فئة
// يتطلب تسجيل دخول الأدمن
// =====================================================

router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    categoryController.updateCategory
);

// =====================================================
// DELETE: حذف فئة
// يتطلب تسجيل دخول الأدمن
// =====================================================

router.delete(
    "/:id",
    authMiddleware,
    categoryController.deleteCategory
);

// =====================================================
// EXPORT
// =====================================================

module.exports = router;
