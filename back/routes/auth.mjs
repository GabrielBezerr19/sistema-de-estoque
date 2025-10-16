const express = require("express");
const { body } = require("express-validator");
const {
  login,
  register,
  getMe,
  updateProfile,
  changePassword,
} = require("../controllers/authController.mjs");
const { auth, admin } = require("../middleware/auth.mjs");
const { handleValidationErrors } = require("../middleware/validation.mjs");

const router = express.Router();

// @route   POST /api/auth/login
// @desc    Login do usuário
// @access  Public
router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
  ],
  handleValidationErrors,
  login
);

// @route   POST /api/auth/register
// @desc    Registrar novo usuário (apenas admin)
// @access  Private/Admin
router.post(
  "/register",
  [
    auth,
    admin,
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("role").isIn(["admin", "user", "manager"]).optional(),
  ],
  handleValidationErrors,
  register
);

// @route   GET /api/auth/me
// @desc    Obter perfil do usuário logado
// @access  Private
router.get("/me", auth, getMe);

// @route   PUT /api/auth/profile
// @desc    Atualizar perfil do usuário
// @access  Private
router.put(
  "/profile",
  [
    auth,
    body("name").trim().isLength({ min: 2, max: 100 }).optional(),
    body("email").isEmail().normalizeEmail().optional(),
    body("phone").trim().optional(),
  ],
  handleValidationErrors,
  updateProfile
);

// @route   PUT /api/auth/change-password
// @desc    Alterar senha do usuário
// @access  Private
router.put(
  "/change-password",
  [
    auth,
    body("currentPassword").isLength({ min: 6 }),
    body("newPassword").isLength({ min: 6 }),
  ],
  handleValidationErrors,
  changePassword
);

module.exports = router;
