
/* =========================================
   CHIKA STORE - COLOR MANAGER
========================================= */

const DEFAULT_STORE_COLORS = {
    primary: "#282522",
    secondary: "#39342f",
    accent: "#ff4f91",
    accentDark: "#e52d70",
    blue: "#65b7e8",
    gold: "#c9a45c",
    background: "#fffdfb",
    surface: "#ffffff",
    text: "#302b28",
    muted: "#827873",
    border: "#ead6a5"
};

const STORE_COLOR_KEYS = Object.keys(DEFAULT_STORE_COLORS);

function isValidHexColor(value) {
    return typeof value === "string" &&
        /^#[0-9A-Fa-f]{6}$/.test(value);
}

function normalizeStoreColors(colors = {}) {
    const result = {};

    STORE_COLOR_KEYS.forEach(key => {
        result[key] = isValidHexColor(colors[key])
            ? colors[key]
            : DEFAULT_STORE_COLORS[key];
    });

    return result;
}

function applyStoreColors(colors = {}) {
    const safeColors = normalizeStoreColors(colors);
    const root = document.documentElement;

    const variables = {
        "--black": safeColors.primary,
        "--black-soft": safeColors.secondary,
        "--accent": safeColors.accent,
        "--accent-dark": safeColors.accentDark,
        "--blue": safeColors.blue,
        "--gold": safeColors.gold,
        "--cream": safeColors.background,
        "--white": safeColors.surface,
        "--text": safeColors.text,
        "--muted": safeColors.muted,
        "--border-color": safeColors.border
    };

    Object.entries(variables).forEach(([name, value]) => {
        root.style.setProperty(name, value);
    });

    return safeColors;
}

window.DEFAULT_STORE_COLORS = DEFAULT_STORE_COLORS;
window.normalizeStoreColors = normalizeStoreColors;
window.applyStoreColors = applyStoreColors;
