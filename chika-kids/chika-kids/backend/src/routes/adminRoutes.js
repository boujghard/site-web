const express = require("express");

const {
    loginAdmin,
    getAdminProfile,
    updateAdminCredentials
} = require("../controllers/adminController");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// ADMIN LOGIN
// =====================================================

router.post(
    "/login",
    loginAdmin
);


// =====================================================
// CURRENT ADMIN PROFILE
// =====================================================

router.get(
    "/me",
    authMiddleware,
    getAdminProfile
);


// =====================================================
// UPDATE ADMIN CREDENTIALS
// =====================================================

router.put(
    "/credentials",
    authMiddleware,
    updateAdminCredentials
);


// =====================================================
// PROTECTED ADMIN TEST
// =====================================================

router.get(
    "/protected",
    authMiddleware,
    (req, res) => {

        res.json({

            success: true,

            message:
                "Admin access granted",

            admin:
                req.admin

        });

    }
);


module.exports = router;