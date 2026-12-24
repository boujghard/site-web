const express = require("express");
const router = express.Router();

const multer = require("multer");

const productController =
    require("../controllers/productController");

const authMiddleware =
    require("../middleware/authMiddleware");


// =====================================================
// MULTER
// الصور تحفظ في الذاكرة مؤقتًا
// ثم يتم رفعها إلى Cloudinary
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

            cb(
                new Error(
                    "Only image files are allowed"
                )
            );
        }
    }
});


// =====================================================
// مهم جدًا:
//
// هذه المسارات يجب أن تكون قبل /:id
// =====================================================

router.get(
    "/featured",
    productController.getFeaturedProducts
);


router.get(
    "/category/:categoryId",
    productController.getProductsByCategory
);


// =====================================================
// المنتجات
// =====================================================

router.get(
    "/",
    productController.getProducts
);


router.get(
    "/:id",
    productController.getProductById
);


// =====================================================
// إنشاء منتج
// =====================================================

router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    productController.createProduct
);


// =====================================================
// تعديل منتج
// =====================================================

router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    productController.updateProduct
);


// =====================================================
// حذف منتج
// =====================================================

router.delete(
    "/:id",
    authMiddleware,
    productController.deleteProduct
);


module.exports = router;