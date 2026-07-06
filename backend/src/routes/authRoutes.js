"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = require("../controllers/AuthController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
const authController = new AuthController_1.AuthController();
// POST /api/auth/register
router.post('/register', authController.register.bind(authController));
// POST /api/auth/login
router.post('/login', authController.login.bind(authController));
// PUT /api/auth/profile
router.put('/profile', authMiddleware_1.protect, authController.updateProfile.bind(authController));
exports.default = router;
//# sourceMappingURL=authRoutes.js.map