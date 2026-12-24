
const SiteSettings = require("../models/SiteSettings");
const cloudinary = require("../config/cloudinary");


// =========================================================
// الإعدادات الافتراضية العامة لأي متجر
// =========================================================

const DEFAULT_SETTINGS = {

    // =====================================================
    // معلومات المتجر
    // =====================================================

    store: {

        name: "متجري",

        subtitle: "متجر إلكتروني",

        description: "",

        currency: "DA",

        language: "ar",

        logo: "",

        favicon: ""

    },


    // =====================================================
    // THEME (ألوان مظهر المتجر)
    // =====================================================

    theme: {

        primaryColor: "#2563eb",

        secondaryColor: "#1e293b",

        accentColor: "#f59e0b",

        backgroundColor: "#ffffff",

        textColor: "#111827",

        headerBgColor: "#1e293b",

        headerTextColor: "#ffffff"

    },


    // =====================================================
    // EMAIL SETTINGS (إعدادات البريد والإشعارات)
    // =====================================================

    emailSettings: {

        emailUser: "",

        orderReceiverEmail: "",

        emailPass: "",

        hasEmailPass: false

    },


    // =====================================================
    // HEADER
    // =====================================================

    header: {

        emoji: "🛍️",

        brand: "متجري",

        subtitle: "متجر إلكتروني",

        deliveryText: ""

    },


    // =====================================================
    // NAVBAR
    // =====================================================

    navbar: {

        logo: "",

        brand: "متجري",

        brandHighlight: ""

    },


    // =====================================================
    // SIDEBAR
    //
    // لا توجد روابط HTML يدوية.
    // type هو الذي يحدد وظيفة العنصر.
    // الأيقونات يتم تحديدها من الخادم.
    // =====================================================

    sidebarTitle: "القائمة",

    sidebar: [

        {
            id: "home",
            type: "home",
            title: "الرئيسية",
            order: 1,
            visible: true
        },

        {
            id: "products",
            type: "products",
            title: "المنتجات",
            order: 2,
            visible: true
        },

        {
            id: "categories",
            type: "categories",
            title: "الفئات",
            order: 3,
            visible: true
        },

        {
            id: "offers",
            type: "offers",
            title: "العروض",
            order: 4,
            visible: true
        },

        {
            id: "featured",
            type: "featured",
            title: "المنتجات المميزة",
            order: 5,
            visible: true
        },

        {
            id: "cart",
            type: "cart",
            title: "سلة المشتريات",
            order: 6,
            visible: true
        },

        {
            id: "contact",
            type: "contact",
            title: "اتصل بنا",
            order: 7,
            visible: true
        },

        {
            id: "privacy",
            type: "privacy",
            title: "الخصوصية",
            order: 8,
            visible: true
        }

    ],


    // =====================================================
    // النص المتحرك
    // =====================================================

    movingText: "",


    // =====================================================
    // HERO
    // =====================================================

    hero: {

        image: "",

        alt: "",

        title: "",

        text: "",

        buttonText: "",

        buttonAction: "products"

    },


    // =====================================================
    // PROMO
    // =====================================================

    promo: {

        title: "",

        text: "",

        buttonText: "",

        buttonAction: "offers"

    },


    // =====================================================
    // عناوين الأقسام
    // =====================================================

    productsTitle: "منتجاتنا",

    categoriesTitle: "الفئات",

    featuresTitle: "لماذا تختار متجرنا؟",


    // =====================================================
    // الفئات
    // =====================================================

    categories: [],


    // =====================================================
    // المنتجات المميزة
    // =====================================================

    featured: [],


    // =====================================================
    // العروض
    // =====================================================

    offers: [],


    // =====================================================
    // المزايا
    // =====================================================

    features: [],


    // =====================================================
    // معلومات الاتصال
    // =====================================================

    contactTitle: "اتصل بنا",

    contact: {

        phone: "",

        email: "",

        address: "",

        whatsapp: "",

        facebook: "",

        instagram: "",

        website: ""

    },


    // =====================================================
    // من نحن
    // =====================================================

    about: {

        title: "من نحن",

        text: ""

    },


    // =====================================================
    // الأسئلة الشائعة
    // =====================================================

    faq: [],


    // =====================================================
    // الشحن
    // =====================================================

    shipping: {

        title: "الشحن والتوصيل",

        text: ""

    },


    // =====================================================
    // الدفع
    // =====================================================

    payment: {

        title: "طرق الدفع",

        text: ""

    },


    // =====================================================
    // الخصوصية
    // =====================================================

    privacyTitle: "سياسة الخصوصية",

    privacyText: "",


    // =====================================================
    // FOOTER
    // =====================================================

    footer: {

        text: "",

        copyright: "",

        showSocial: true

    }

};


// =========================================================
// نسخ الإعدادات الافتراضية
// =========================================================

function cloneDefaults() {

    return JSON.parse(
        JSON.stringify(DEFAULT_SETTINGS)
    );

}


// =========================================================
// تحويل القيمة إلى Boolean
// =========================================================

function normalizeBoolean(value, defaultValue = true) {

    if (value === false || value === "false" || value === 0) {
        return false;
    }

    if (value === true || value === "true" || value === 1) {
        return true;
    }

    return defaultValue;

}


// =========================================================
// التحقق من صحة لون Hex وتوحيد THEME
// =========================================================

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function normalizeHexColor(value, fallback) {

    if (typeof value === "string" && HEX_COLOR_REGEX.test(value.trim())) {
        return value.trim().toLowerCase();
    }

    return fallback;

}

function normalizeTheme(sourceTheme, baseTheme) {

    const source =
        sourceTheme &&
        typeof sourceTheme === "object" &&
        !Array.isArray(sourceTheme)
            ? sourceTheme
            : {};

    return {

        primaryColor: normalizeHexColor(source.primaryColor, baseTheme.primaryColor),
        secondaryColor: normalizeHexColor(source.secondaryColor, baseTheme.secondaryColor),
        accentColor: normalizeHexColor(source.accentColor, baseTheme.accentColor),
        backgroundColor: normalizeHexColor(source.backgroundColor, baseTheme.backgroundColor),
        textColor: normalizeHexColor(source.textColor, baseTheme.textColor),
        headerBgColor: normalizeHexColor(source.headerBgColor, baseTheme.headerBgColor),
        headerTextColor: normalizeHexColor(source.headerTextColor, baseTheme.headerTextColor)

    };

}


// =========================================================
// توحيد إعدادات البريد (EMAIL_USER / ORDER_RECEIVER_EMAIL / EMAIL_PASS)
// =========================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {

    return EMAIL_REGEX.test(String(value || "").trim().toLowerCase());

}

function normalizeEmailValue(value, fallback = "") {

    const cleaned = String(value || "").trim().toLowerCase();

    if (!cleaned) {
        return "";
    }

    return EMAIL_REGEX.test(cleaned) ? cleaned : fallback;

}

function normalizeEmailSettings(sourceEmail, existingEmail = {}) {

    const source =
        sourceEmail &&
        typeof sourceEmail === "object" &&
        !Array.isArray(sourceEmail)
            ? sourceEmail
            : {};

    const existing =
        existingEmail &&
        typeof existingEmail === "object" &&
        !Array.isArray(existingEmail)
            ? existingEmail
            : {};

    const incomingPass =
        typeof source.emailPass === "string"
            ? source.emailPass.trim()
            : "";

    const existingPass =
        typeof existing.emailPass === "string"
            ? existing.emailPass.trim()
            : "";

    const resolvedPass = incomingPass || existingPass;

    const emailUser =
        source.emailUser !== undefined
            ? normalizeEmailValue(source.emailUser, existing.emailUser || "")
            : (existing.emailUser || "");

    const orderReceiverEmail =
        source.orderReceiverEmail !== undefined
            ? normalizeEmailValue(source.orderReceiverEmail, existing.orderReceiverEmail || "")
            : (existing.orderReceiverEmail || "");

    return {

        emailUser,
        orderReceiverEmail,
        emailPass: resolvedPass,
        hasEmailPass: Boolean(resolvedPass)

    };

}

function sanitizeSettingsForResponse(settings) {

    const safe = JSON.parse(JSON.stringify(settings || {}));
    const email = safe.emailSettings || {};

    safe.emailSettings = {

        emailUser: email.emailUser || "",
        orderReceiverEmail: email.orderReceiverEmail || "",
        hasEmailPass: Boolean(email.emailPass || email.hasEmailPass)

    };

    return safe;

}


// =========================================================
// أنواع عناصر القائمة
// =========================================================

const SIDEBAR_TYPES = {

    home: { icon: "bi-house-door-fill", title: "الرئيسية" },
    products: { icon: "bi-bag-fill", title: "المنتجات" },
    categories: { icon: "bi-grid-fill", title: "الفئات" },
    offers: { icon: "bi-tags-fill", title: "العروض" },
    featured: { icon: "bi-star-fill", title: "المنتجات المميزة" },
    cart: { icon: "bi-cart-fill", title: "سلة المشتريات" },
    contact: { icon: "bi-telephone-fill", title: "اتصل بنا" },
    privacy: { icon: "bi-shield-lock-fill", title: "الخصوصية" }

};

function detectSidebarType(item) {

    if (item && item.type && SIDEBAR_TYPES[item.type]) {
        return item.type;
    }

    const id = String(item?.id || "").toLowerCase();

    const legacyMap = {
        home: "home",
        girls: "categories",
        boys: "categories",
        sets: "categories",
        newborn: "categories",
        products: "products",
        categories: "categories",
        offers: "offers",
        featured: "featured",
        cart: "cart",
        contact: "contact",
        privacy: "privacy"
    };

    return legacyMap[id] || "products";

}

function normalizeSidebarItem(item, index) {

    const source = item && typeof item === "object" ? item : {};
    const type = detectSidebarType(source);
    const definition = SIDEBAR_TYPES[type];

    return {

        id: source.id || `${type}_${index + 1}`,
        type,
        icon: definition.icon,
        title: source.title || definition.title,
        order: Number(source.order) || index + 1,
        visible: normalizeBoolean(source.visible, true)

    };

}

function normalizeSidebar(sourceSidebar) {

    if (!Array.isArray(sourceSidebar)) {
        return cloneDefaults().sidebar;
    }

    return sourceSidebar
        .map(normalizeSidebarItem)
        .sort((a, b) => Number(a.order) - Number(b.order))
        .map((item, index) => ({ ...item, order: index + 1 }));

}

function normalizeCategories(sourceCategories) {

    if (!Array.isArray(sourceCategories)) {
        return [];
    }

    return sourceCategories
        .map((category, index) => {

            const item = category && typeof category === "object" ? category : {};

            return {

                id: item.id || `category_${index + 1}`,
                slug: item.slug || item.id || `category-${index + 1}`,
                title: item.title || "",
                image: item.image || "",
                button: item.button || "عرض المنتجات",
                alt: item.alt || item.title || "",
                order: Number(item.order) || index + 1,
                visible: normalizeBoolean(item.visible, true)

            };

        })
        .sort((a, b) => Number(a.order) - Number(b.order))
        .map((item, index) => ({ ...item, order: index + 1 }));

}

function normalizeFeatures(sourceFeatures) {

    if (!Array.isArray(sourceFeatures)) {
        return [];
    }

    return sourceFeatures
        .map((feature, index) => {

            const item = feature && typeof feature === "object" ? feature : {};

            return {

                id: item.id || `feature_${index + 1}`,
                icon: item.icon || "bi-star-fill",
                title: item.title || "",
                text: item.text || "",
                order: Number(item.order) || index + 1,
                visible: normalizeBoolean(item.visible, true)

            };

        })
        .sort((a, b) => Number(a.order) - Number(b.order))
        .map((item, index) => ({ ...item, order: index + 1 }));

}

function normalizeOffers(sourceOffers) {

    if (!Array.isArray(sourceOffers)) {
        return [];
    }

    return sourceOffers
        .map((offer, index) => {

            const item = offer && typeof offer === "object" ? offer : {};

            return {

                id: item.id || `offer_${index + 1}`,
                productId: item.productId || item.product_id || null,
                oldPrice: item.oldPrice ?? item.old_price ?? "",
                offerPrice: item.offerPrice ?? item.offer_price ?? "",
                title: item.title || "",
                description: item.description || "",
                badge: item.badge || "عرض",
                order: Number(item.order) || index + 1,
                active: normalizeBoolean(item.active, true)

            };

        })
        .filter(offer => offer.productId !== null)
        .sort((a, b) => Number(a.order) - Number(b.order))
        .map((item, index) => ({ ...item, order: index + 1 }));

}

function normalizeFeatured(sourceFeatured) {

    if (!Array.isArray(sourceFeatured)) {
        return [];
    }

    return sourceFeatured
        .map((item, index) => {

            if (typeof item === "number" || typeof item === "string") {
                return { productId: item, order: index + 1, active: true };
            }

            return {

                productId: item.productId || item.product_id || item.id || null,
                order: Number(item.order) || index + 1,
                active: normalizeBoolean(item.active, true)

            };

        })
        .filter(item => item.productId !== null);

}

function normalizeFaq(sourceFaq) {

    if (!Array.isArray(sourceFaq)) {
        return [];
    }

    return sourceFaq.map((item, index) => {

        const faq = item && typeof item === "object" ? item : {};

        return {

            id: faq.id || `faq_${index + 1}`,
            question: faq.question || "",
            answer: faq.answer || "",
            order: Number(faq.order) || index + 1,
            visible: normalizeBoolean(faq.visible, true)

        };

    });

}


// =========================================================
// توحيد الإعدادات بالكامل
// =========================================================

function normalizeSettings(input = {}, existingEmail = {}) {

    const base = cloneDefaults();
    const source = input && typeof input === "object" && !Array.isArray(input) ? input : {};

    const normalized = {

        ...base,
        ...source,
        store: { ...base.store, ...(source.store || {}) },
        theme: normalizeTheme(source.theme, base.theme),
        emailSettings: normalizeEmailSettings(source.emailSettings, existingEmail),
        header: { ...base.header, ...(source.header || {}) },
        navbar: { ...base.navbar, ...(source.navbar || {}) },
        hero: { ...base.hero, ...(source.hero || {}) },
        promo: { ...base.promo, ...(source.promo || {}) },
        contact: { ...base.contact, ...(source.contact || {}) },
        about: { ...base.about, ...(source.about || {}) },
        shipping: { ...base.shipping, ...(source.shipping || {}) },
        payment: { ...base.payment, ...(source.payment || {}) },
        footer: { ...base.footer, ...(source.footer || {}) }

    };

    normalized.sidebar = normalizeSidebar(source.sidebar);
    normalized.categories = normalizeCategories(source.categories);
    normalized.features = normalizeFeatures(source.features);
    normalized.offers = normalizeOffers(source.offers);
    normalized.featured = normalizeFeatured(source.featured);
    normalized.faq = normalizeFaq(source.faq);

    normalized.productsTitle = source.productsTitle ?? base.productsTitle;
    normalized.categoriesTitle = source.categoriesTitle ?? base.categoriesTitle;
    normalized.featuresTitle = source.featuresTitle ?? base.featuresTitle;
    normalized.featuresSection = {
        title: source.featuresSection?.title || source.featuresTitle || base.featuresTitle
    };

    return normalized;

}


// =========================================================
// التأكد من وجود الإعدادات
// =========================================================

async function ensureSettings() {

    let row = await SiteSettings.get();

    if (!row) {
        row = await SiteSettings.save(cloneDefaults());
    }

    return row;

}


// =========================================================
// GET SETTINGS
// =========================================================

exports.getSettings = async (req, res) => {

    try {
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

        const row = await ensureSettings();
        const settings = normalizeSettings(row.settings, row.settings?.emailSettings || {});

        return res.json({

            success: true,
            settings: sanitizeSettingsForResponse(settings),
            updated_at: row.updated_at

        });

    } catch (error) {

        console.error("getSettings:", error);

        return res.status(500).json({

            success: false,
            message: "فشل تحميل إعدادات الموقع",
            error: error.message

        });

    }

};


// =========================================================
// UPDATE SETTINGS
// =========================================================

exports.updateSettings = async (req, res) => {

    try {

        const rawBody = req.body && typeof req.body === "object" ? req.body : {};
        const incoming =
            rawBody.settings && typeof rawBody.settings === "object" && !Array.isArray(rawBody.settings)
                ? rawBody.settings
                : rawBody;

        if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
            return res.status(400).json({
                success: false,
                message: "بيانات الإعدادات غير صحيحة"
            });
        }

        if (incoming.emailSettings && typeof incoming.emailSettings === "object") {
            const { emailUser, orderReceiverEmail } = incoming.emailSettings;
            if (emailUser && !isValidEmail(emailUser)) {
                return res.status(400).json({
                    success: false,
                    message: "صيغة بريد الإرسال (EMAIL_USER) غير صحيحة"
                });
            }
            if (orderReceiverEmail && !isValidEmail(orderReceiverEmail)) {
                return res.status(400).json({
                    success: false,
                    message: "صيغة بريد استقبال الطلبات (ORDER_RECEIVER_EMAIL) غير صحيحة"
                });
            }
        }

        const currentRow = await SiteSettings.get();
        const currentRaw = currentRow?.settings || {};
        const currentSettings = normalizeSettings(currentRaw, currentRaw.emailSettings || {});

        const mergedInput = {

            ...currentSettings,
            ...incoming,
            store: { ...currentSettings.store, ...(incoming.store || {}) },
            theme: { ...currentSettings.theme, ...(incoming.theme || {}) },
            emailSettings: normalizeEmailSettings(
                incoming.emailSettings,
                currentSettings.emailSettings
            ),
            header: { ...currentSettings.header, ...(incoming.header || {}) },
            navbar: { ...currentSettings.navbar, ...(incoming.navbar || {}) },
            hero: { ...currentSettings.hero, ...(incoming.hero || {}) },
            promo: { ...currentSettings.promo, ...(incoming.promo || {}) },
            contact: { ...currentSettings.contact, ...(incoming.contact || {}) },
            about: { ...currentSettings.about, ...(incoming.about || {}) },
            shipping: { ...currentSettings.shipping, ...(incoming.shipping || {}) },
            payment: { ...currentSettings.payment, ...(incoming.payment || {}) },
            footer: { ...currentSettings.footer, ...(incoming.footer || {}) }

        };

        const finalSettings = normalizeSettings(mergedInput, currentSettings.emailSettings);
        const row = await SiteSettings.save(finalSettings);
        const savedSettings = normalizeSettings(row.settings, finalSettings.emailSettings);

        return res.json({

            success: true,
            message: "تم حفظ جميع إعدادات الموقع بنجاح",
            settings: sanitizeSettingsForResponse(savedSettings),
            updated_at: row.updated_at

        });

    } catch (error) {

        console.error("updateSettings:", error);

        return res.status(500).json({

            success: false,
            message: "فشل حفظ الإعدادات",
            error: error.message

        });

    }

};


// =========================================================
// RESET SETTINGS
// =========================================================

exports.resetSettings = async (req, res) => {

    try {

        const currentRow = await SiteSettings.get();
        const existingEmail = currentRow?.settings?.emailSettings || {};
        const defaults = cloneDefaults();

        defaults.emailSettings = normalizeEmailSettings({}, existingEmail);

        const row = await SiteSettings.save(defaults);
        const cleanSettings = normalizeSettings(row.settings, defaults.emailSettings);

        return res.json({

            success: true,
            message: "تمت إعادة الإعدادات الافتراضية",
            settings: sanitizeSettingsForResponse(cleanSettings),
            updated_at: row.updated_at

        });

    } catch (error) {

        console.error("resetSettings:", error);

        return res.status(500).json({

            success: false,
            message: "فشل إعادة الإعدادات",
            error: error.message

        });

    }

};


// =========================================================
// رفع صورة إلى Cloudinary
// =========================================================

function uploadBuffer(buffer) {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            { folder: "chika-kids/site", resource_type: "image" },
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

}


// =========================================================
// UPLOAD SETTINGS IMAGE
// =========================================================

exports.uploadSettingsImage = async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "اختر صورة أولاً"
            });
        }

        const result = await uploadBuffer(req.file.buffer);

        return res.json({

            success: true,
            url: result.secure_url

        });

    } catch (error) {

        console.error("uploadSettingsImage:", error);

        return res.status(500).json({

            success: false,
            message: "فشل رفع الصورة إلى Cloudinary",
            error: error.message

        });

    }

};


// =========================================================
// تصدير الإعدادات الافتراضية
// مفيد للاختبار أو الاستخدام داخل ملفات أخرى.
// =========================================================

exports.DEFAULT_SETTINGS = DEFAULT_SETTINGS;