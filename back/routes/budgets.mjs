const express = require("express");
const { body } = require("express-validator");
const {
  createBudget,
  getBudgets,
  getBudget,
  updateBudget,
  updateBudgetStatus,
  generatePDF,
} = require("../controllers/budgetController.mjs");
const { auth } = require("../middleware/auth.mjs");
const { handleValidationErrors } = require("../middleware/validation.mjs");

const router = express.Router();

// Todas as rotas são protegidas
router.use(auth);

// @route   GET /api/budgets
// @desc    Obter todos os orçamentos
// @access  Private
router.get("/", getBudgets);

// @route   GET /api/budgets/:id
// @desc    Obter orçamento por ID
// @access  Private
router.get("/:id", getBudget);

// @route   POST /api/budgets
// @desc    Criar novo orçamento
// @access  Private
router.post(
  "/",
  [
    body("client.name").trim().isLength({ min: 2, max: 100 }),
    body("client.phone").trim().isLength({ min: 8 }),
    body("client.email").isEmail().normalizeEmail().optional(),
    body("items").isArray({ min: 1 }),
    body("items.*.product").isMongoId(),
    body("items.*.quantity").isInt({ min: 1 }),
    body("items.*.unitPrice").isFloat({ min: 0 }),
    body("items.*.discount").isFloat({ min: 0 }).optional(),
    body("validity").isInt({ min: 1, max: 30 }).optional(),
    body("notes").trim().optional(),
  ],
  handleValidationErrors,
  createBudget
);

// @route   PUT /api/budgets/:id
// @desc    Atualizar orçamento
// @access  Private
router.put("/:id", updateBudget);

// @route   PATCH /api/budgets/:id/status
// @desc    Atualizar status do orçamento
// @access  Private
router.patch(
  "/:id/status",
  [
    body("status").isIn([
      "draft",
      "sent",
      "approved",
      "rejected",
      "expired",
      "converted",
    ]),
  ],
  handleValidationErrors,
  updateBudgetStatus
);

// @route   GET /api/budgets/:id/pdf
// @desc    Gerar PDF do orçamento
// @access  Private
router.get("/:id/pdf", generatePDF);

module.exports = router;
