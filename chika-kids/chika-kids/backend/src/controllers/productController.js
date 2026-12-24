const Product = require("../models/Product");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");


// =========================================================
// رفع الصورة إلى Cloudinary
// =========================================================
const uploadImageToCloudinary = (buffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "chika-kids/products",
                resource_type: "image"
            },

            (error, result) => {

                if (error) {
                    reject(error);
                    return;
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};


// =========================================================
// GET /api/products
// جميع المنتجات
// =========================================================
exports.getProducts = async (req, res) => {

    try {

        const products = await Product.getAll();

        res.json({
            success: true,
            products
        });

    } catch (error) {

        console.error("Get products error:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتجات",
            error: error.message
        });
    }
};


// =========================================================
// GET /api/products/:id
// منتج واحد
// =========================================================
exports.getProductById = async (req, res) => {

    try {

        const product = await Product.getById(req.params.id);

        if (!product) {

            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {

        console.error("Get product error:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتج",
            error: error.message
        });
    }
};


// =========================================================
// GET /api/products/category/:categoryId
// منتجات فئة محددة
// =========================================================
exports.getProductsByCategory = async (req, res) => {

    try {

        const categoryId = Number(req.params.categoryId);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {

            return res.status(400).json({
                success: false,
                message: "معرف الفئة غير صالح"
            });
        }

        const products =
            await Product.getByCategory(categoryId);

        res.json({
            success: true,
            category_id: categoryId,
            products
        });

    } catch (error) {

        console.error(
            "Get products by category error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب منتجات الفئة",
            error: error.message
        });
    }
};


// =========================================================
// GET /api/products/featured
// المنتجات المقترحة
// =========================================================
exports.getFeaturedProducts = async (req, res) => {

    try {

        const products =
            await Product.getFeatured();

        res.json({
            success: true,
            products
        });

    } catch (error) {

        console.error(
            "Get featured products error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتجات المقترحة",
            error: error.message
        });
    }
};


// =========================================================
// POST /api/products
// إنشاء منتج
// =========================================================
exports.createProduct = async (req, res) => {

    try {

        const {
            name,
            price,
            description,
            category_id,
            is_featured
        } = req.body;


        // -----------------------------------------------
        // التحقق من البيانات الأساسية
        // -----------------------------------------------

        const cleanName = String(name || "").trim();
        const numericPrice = Number(price);

        if (!cleanName || price === undefined || price === "" || !Number.isFinite(numericPrice) || numericPrice < 0) {

            return res.status(400).json({
                success: false,
                message: "اسم المنتج والسعر مطلوبان"
            });
        }


        // -----------------------------------------------
        // التحقق من الفئة
        // -----------------------------------------------

        const categoryId = Number(category_id);
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({ success: false, message: "يرجى اختيار فئة للمنتج" });
        }
        const selectedCategory = await Category.getById(categoryId);
        if (!selectedCategory || !selectedCategory.is_active) {
            return res.status(400).json({ success: false, message: "الفئة المحددة غير موجودة أو غير نشطة" });
        }

        // -----------------------------------------------
        // رفع الصورة
        // -----------------------------------------------

        let imageUrl = null;

        if (req.file) {

            const uploaded =
                await uploadImageToCloudinary(
                    req.file.buffer
                );

            imageUrl = uploaded.secure_url;
        }


        // -----------------------------------------------
        // إنشاء المنتج
        // -----------------------------------------------

        const product = await Product.create({

            name: cleanName,

            price: numericPrice,

            description:
                String(description || "").trim(),

            image: imageUrl,

            category_id: categoryId,

            is_featured:
                is_featured === true ||
                is_featured === "true"
        });


        res.status(201).json({
            success: true,
            message: "تم إنشاء المنتج بنجاح",
            product
        });

    } catch (error) {

        console.error(
            "Create product error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء إنشاء المنتج",
            error: error.message
        });
    }
};


// =========================================================
// PUT /api/products/:id
// تعديل منتج
// =========================================================
exports.updateProduct = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                success: false,
                message: "معرف المنتج غير صالح"
            });
        }


        // -----------------------------------------------
        // التأكد من وجود المنتج
        // -----------------------------------------------

        const existingProduct =
            await Product.getById(id);

        if (!existingProduct) {

            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }


        const {
            name,
            price,
            description,
            category_id,
            is_featured
        } = req.body;

        const cleanName = String(name !== undefined ? name : existingProduct.name).trim();
        const numericPrice = Number(price !== undefined ? price : existingProduct.price);
        if (!cleanName || !Number.isFinite(numericPrice) || numericPrice < 0) {
            return res.status(400).json({ success: false, message: "اسم المنتج والسعر الصحيح مطلوبان" });
        }

        const categoryId = category_id !== undefined && category_id !== ""
            ? Number(category_id)
            : Number(existingProduct.category_id);
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({ success: false, message: "يرجى اختيار فئة للمنتج" });
        }
        const selectedCategory = await Category.getById(categoryId);
        if (!selectedCategory || (!selectedCategory.is_active && categoryId !== Number(existingProduct.category_id))) {
            return res.status(400).json({ success: false, message: "الفئة المحددة غير موجودة أو غير نشطة" });
        }


        // -----------------------------------------------
        // الصورة
        //
        // إذا لم يرسل المستخدم صورة جديدة:
        // لا نرسل رابط الصورة القديمة من الواجهة.
        // نحتفظ بها داخل Controller.
        // -----------------------------------------------

        let imageUrl = null;

        if (req.file) {

            const uploaded =
                await uploadImageToCloudinary(
                    req.file.buffer
                );

            imageUrl = uploaded.secure_url;
        }


        // -----------------------------------------------
        // تعديل المنتج
        // -----------------------------------------------

        const product = await Product.update(id, {

            name: cleanName,

            price: numericPrice,

            description:
                description !== undefined
                    ? String(description).trim()
                    : existingProduct.description,

            image: imageUrl,

            category_id: categoryId,

            is_featured:
                is_featured === true ||
                is_featured === "true"
        });


        res.json({
            success: true,
            message: "تم تعديل المنتج بنجاح",
            product
        });

    } catch (error) {

        console.error(
            "Update product error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء تعديل المنتج",
            error: error.message
        });
    }
};


// =========================================================
// DELETE /api/products/:id
// حذف منتج
// =========================================================
exports.deleteProduct = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                success: false,
                message: "معرف المنتج غير صالح"
            });
        }


        const product =
            await Product.delete(id);


        if (!product) {

            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }


        res.json({
            success: true,
            message: "تم حذف المنتج بنجاح",
            product
        });

    } catch (error) {

        console.error(
            "Delete product error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء حذف المنتج",
            error: error.message
        });
    }
};