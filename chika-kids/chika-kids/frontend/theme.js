/* =========================================================
   CHIKA KIDS — THEME BINDING (MATCHING index.html /api/settings)
========================================================= */
(function () {
    "use strict";

    const DEFAULT_API_URL = window.CHIKA_API_BASE || "http://localhost:5000/api";
    const HEX_6_RE = /^#[0-9A-Fa-f]{6}$/;

    function isValidHex6(value) {
        return typeof value === "string" && HEX_6_RE.test(value.trim());
    }

    function applyTheme(theme = {}) {
        const t = theme && typeof theme === "object" ? theme : {};
        const root = document.documentElement;

        const secondary = isValidHex6(t.secondaryColor) ? t.secondaryColor.trim() : null;
        const headerBg = isValidHex6(t.headerBgColor) ? t.headerBgColor.trim() : null;
        const primary = isValidHex6(t.primaryColor) ? t.primaryColor.trim() : null;
        const accent = isValidHex6(t.accentColor) ? t.accentColor.trim() : null;
        const bg = isValidHex6(t.backgroundColor) ? t.backgroundColor.trim() : null;
        const text = isValidHex6(t.textColor) ? t.textColor.trim() : null;

        const vars = {
            "--black": secondary || headerBg,
            "--black-soft": secondary,
            "--primary": secondary || headerBg,
            "--accent": primary || accent,
            "--accent-dark": accent || primary,
            "--pink": primary || accent,
            "--pink-dark": accent || primary,
            "--cream": bg,
            "--text": text,
            "--theme-primary": primary || accent,
            "--theme-secondary": secondary || headerBg,
            "--theme-accent": accent || primary,
            "--theme-header-bg": headerBg || secondary,
            "--theme-bg": bg,
            "--theme-text": text
        };

        Object.entries(vars).forEach(([cssVar, color]) => {
            if (color) {
                root.style.setProperty(cssVar, color);
            }
        });

        try {
            const currentCache = JSON.parse(localStorage.getItem("chika_theme_raw") || "{}");
            const merged = { ...currentCache, ...t };
            localStorage.setItem("chika_theme_raw", JSON.stringify(merged));
        } catch (_) {}

        window.dispatchEvent(new CustomEvent("chika:theme-applied", { detail: t }));
        return t;
    }

    function applyCachedTheme() {
        try {
            const raw = localStorage.getItem("chika_theme_raw");
            if (raw) {
                return applyTheme(JSON.parse(raw));
            }
        } catch (_) {}
        return null;
    }

    async function loadSettings(apiUrl) {
        const base = String(apiUrl || window.API_URL || window.API_BASE || DEFAULT_API_URL).replace(/\/+$/, "");
        try {
            const response = await fetch(`${base}/settings`, { cache: "no-store" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const settingsData = data?.settings || data?.data || data || {};
            if (settingsData && settingsData.theme) {
                applyTheme(settingsData.theme);
            }
            return settingsData;
        } catch (error) {
            console.error("LOAD SETTINGS ERROR:", error);
            return null;
        }
    }

    window.applyTheme = applyTheme;
    window.ChikaTheme = {
        applyTheme,
        applyCachedTheme,
        loadSettings,
        loadAndApplyFromApi: loadSettings
    };

    applyCachedTheme();

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            loadSettings();
        }, { once: true });
    } else {
        loadSettings();
    }
})();
