const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");

const uploadBufferToCloudinary = (buffer) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
        { folder: "chika-kids/categories", resource_type: "image" },
        (error, result) => error ? reject(error) : resolve(result)
    );
    stream.end(buffer);
});

function makeSlug(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}-]/gu, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

function parseBoolean(value, fallback = true) {
    if (value === undefined || value === null || value === "") return fallback;
    return [true, 1, "1", "true", "on", "yes"].includes(
        typeof value === "string" ? value.toLowerCase().trim() : value
    );
}

function parseSortOrder(value, fallback = 1) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 ? number : fallback;
}

function sendError(res, error, defaultMessage) {
    console.error(defaultMessage, error);
    if (error.code === "23505") {
        return res.status(409).json({ success: false, message: "هذا المعرف مستخدم لفئة أخرى" });
    }
    return res.status(500).json({
        success: false,
        message: defaultMessage,
        error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
}

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.getAll();
        res.json({ success: true, categories });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء جلب الفئات");
    }
};

exports.getActiveCategories = async (req, res) => {
    try {
        const categories = await Category.getActive();
        res.json({ success: true, categories });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء جلب الفئات النشطة");
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "معرف الفئة غير صالح" });
        }
        const category = await Category.getById(id);
        if (!category) return res.status(404).json({ success: false, message: "الفئة غير موجودة" });
        res.json({ success: true, category });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء جلب الفئة");
    }
};

exports.getCategoryBySlug = async (req, res) => {
    try {
        const category = await Category.getBySlug(req.params.slug, true);
        if (!category) return res.status(404).json({ success: false, message: "الفئة غير موجودة أو غير نشطة" });
        res.json({ success: true, category });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء جلب الفئة");
    }
};

exports.createCategory = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        if (!name) return res.status(400).json({ success: false, message: "اسم الفئة مطلوب" });

        const slug = makeSlug(req.body.slug || name) || `category-${Date.now()}`;
        const duplicate = await Category.getBySlug(slug, false);
        if (duplicate) return res.status(409).json({ success: false, message: "هذا المعرف مستخدم من قبل" });

        let image = String(req.body.image || "").trim() || null;
        if (req.file) {
            const uploaded = await uploadBufferToCloudinary(req.file.buffer);
            image = uploaded.secure_url;
        }

        const category = await Category.create({
            name,
            slug,
            image,
            button_text: String(req.body.button_text || req.body.description || "").trim(),
            alt_text: String(req.body.alt_text || name).trim(),
            sort_order: parseSortOrder(req.body.sort_order, 1),
            is_active: parseBoolean(req.body.is_active, true)
        });

        res.status(201).json({ success: true, message: "تم إنشاء الفئة بنجاح", category });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء إنشاء الفئة");
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success: false, message: "معرف الفئة غير صالح" });

        const current = await Category.getById(id);
        if (!current) return res.status(404).json({ success: false, message: "الفئة غير موجودة" });

        const name = req.body.name !== undefined ? String(req.body.name).trim() : current.name;
        const slug = makeSlug(req.body.slug !== undefined ? req.body.slug : current.slug);
        if (!name || !slug) return res.status(400).json({ success: false, message: "اسم الفئة والمعرف النصي مطلوبان" });

        const duplicate = await Category.getBySlug(slug, false);
        if (duplicate && Number(duplicate.id) !== id) return res.status(409).json({ success: false, message: "هذا المعرف مستخدم من قبل" });

        let image = null;
        if (req.file) {
            const uploaded = await uploadBufferToCloudinary(req.file.buffer);
            image = uploaded.secure_url;
        } else if (req.body.image !== undefined) {
            image = String(req.body.image || "").trim() || null;
        }

        const category = await Category.update(id, {
            name,
            slug,
            image,
            button_text: req.body.button_text !== undefined
                ? String(req.body.button_text).trim()
                : current.button_text,
            alt_text: req.body.alt_text !== undefined
                ? String(req.body.alt_text).trim()
                : current.alt_text,
            sort_order: req.body.sort_order !== undefined
                ? parseSortOrder(req.body.sort_order, current.sort_order)
                : current.sort_order,
            is_active: req.body.is_active !== undefined
                ? parseBoolean(req.body.is_active, current.is_active)
                : current.is_active
        });

        if (!category) return res.status(404).json({ success: false, message: "الفئة غير موجودة" });
        res.json({ success: true, message: "تم تحديث الفئة بنجاح", category });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء تحديث الفئة");
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success: false, message: "معرف الفئة غير صالح" });

        const current = await Category.getById(id);
        if (!current) return res.status(404).json({ success: false, message: "الفئة غير موجودة" });

        const deleted = await Category.delete(id);
        if (!deleted) {
            return res.status(409).json({
                success: false,
                message: "لا يمكن حذف هذه الفئة لأنها تحتوي على منتجات. انقل منتجاتها إلى فئة أخرى أولاً."
            });
        }
        res.json({ success: true, message: "تم حذف الفئة بنجاح", category: deleted });
    } catch (error) {
        return sendError(res, error, "حدث خطأ أثناء حذف الفئة");
    }
};
