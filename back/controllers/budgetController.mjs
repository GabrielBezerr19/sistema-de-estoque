const Budget = require("../models/Budget.mjs");
const Product = require("../models/Product");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// @desc    Criar novo orçamento
// @route   POST /api/budgets
// @access  Private
exports.createBudget = async (req, res) => {
  try {
    const { client, vehicle, items, validity, notes } = req.body;

    // Validar produtos e estoque
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Produto não encontrado: ${item.product}`,
        });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Estoque insuficiente para ${product.name}. Disponível: ${product.quantity}`,
        });
      }
    }

    const budgetData = {
      client,
      vehicle: vehicle || {},
      items,
      validity: validity || 7,
      notes,
      createdBy: req.user.id,
    };

    const budget = await Budget.create(budgetData);

    // Popular dados para resposta
    await budget.populate("items.product");
    await budget.populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "Orçamento criado com sucesso",
      data: { budget },
    });
  } catch (error) {
    console.error("Erro ao criar orçamento:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Obter todos os orçamentos
// @route   GET /api/budgets
// @access  Private
exports.getBudgets = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      startDate,
      endDate,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Construir filtros
    const filter = {};

    if (search) {
      filter.$or = [
        { budgetNumber: { $regex: search, $options: "i" } },
        { "client.name": { $regex: search, $options: "i" } },
        { "client.email": { $regex: search, $options: "i" } },
      ];
    }

    if (status) filter.status = status;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Ordenação
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Paginação
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const budgets = await Budget.find(filter)
      .populate("items.product", "name code")
      .populate("createdBy", "name")
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Budget.countDocuments(filter);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        budgets,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1,
        },
      },
    });
  } catch (error) {
    console.error("Erro ao buscar orçamentos:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Obter orçamento por ID
// @route   GET /api/budgets/:id
// @access  Private
exports.getBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id)
      .populate("items.product")
      .populate("createdBy", "name email");

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Orçamento não encontrado",
      });
    }

    res.json({
      success: true,
      data: { budget },
    });
  } catch (error) {
    console.error("Erro ao buscar orçamento:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Atualizar orçamento
// @route   PUT /api/budgets/:id
// @access  Private
exports.updateBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Orçamento não encontrado",
      });
    }

    // Validar se pode ser editado
    if (budget.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Apenas orçamentos em rascunho podem ser editados",
      });
    }

    const updatedBudget = await Budget.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate("items.product")
      .populate("createdBy", "name email");

    res.json({
      success: true,
      message: "Orçamento atualizado com sucesso",
      data: { budget: updatedBudget },
    });
  } catch (error) {
    console.error("Erro ao atualizar orçamento:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Atualizar status do orçamento
// @route   PATCH /api/budgets/:id/status
// @access  Private
exports.updateBudgetStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Orçamento não encontrado",
      });
    }

    budget.status = status;
    await budget.save();

    res.json({
      success: true,
      message: "Status do orçamento atualizado com sucesso",
      data: { budget },
    });
  } catch (error) {
    console.error("Erro ao atualizar status:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Gerar PDF do orçamento
// @route   GET /api/budgets/:id/pdf
// @access  Private
exports.generatePDF = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id)
      .populate("items.product")
      .populate("createdBy", "name email");

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Orçamento não encontrado",
      });
    }

    // Criar diretório se não existir
    const pdfDir = path.join("uploads", "budgets");
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }

    const pdfPath = path.join(pdfDir, `${budget.budgetNumber}.pdf`);

    // Criar documento PDF
    const doc = new PDFDocument({ margin: 50 });

    // Salvar arquivo
    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    // Header
    doc.fontSize(20).font("Helvetica-Bold").text("AUTOPEÇAS PRO", 50, 50);
    doc
      .fontSize(10)
      .font("Helvetica")
      .text("Sistema de Gestão de Estoque e Orçamentos", 50, 75);

    // Linha divisória
    doc.moveTo(50, 100).lineTo(550, 100).stroke();

    // Informações do orçamento
    doc.fontSize(16).font("Helvetica-Bold").text("ORÇAMENTO", 50, 120);
    doc.fontSize(10).font("Helvetica");

    let yPosition = 150;

    // Número e data
    doc.text(`Número: ${budget.budgetNumber}`, 50, yPosition);
    doc.text(
      `Data: ${new Date(budget.createdAt).toLocaleDateString("pt-BR")}`,
      300,
      yPosition
    );
    yPosition += 20;

    doc.text(`Validade: ${budget.validity} dias`, 50, yPosition);
    doc.text(`Status: ${getStatusText(budget.status)}`, 300, yPosition);
    yPosition += 40;

    // Informações do cliente
    doc.font("Helvetica-Bold").text("CLIENTE:", 50, yPosition);
    doc.font("Helvetica");
    yPosition += 15;
    doc.text(`Nome: ${budget.client.name}`, 50, yPosition);
    yPosition += 12;
    doc.text(`Telefone: ${budget.client.phone}`, 50, yPosition);
    yPosition += 12;
    if (budget.client.email) {
      doc.text(`Email: ${budget.client.email}`, 50, yPosition);
      yPosition += 12;
    }
    yPosition += 20;

    // Informações do veículo (se existir)
    if (budget.vehicle && budget.vehicle.model) {
      doc.font("Helvetica-Bold").text("VEÍCULO:", 50, yPosition);
      doc.font("Helvetica");
      yPosition += 15;
      doc.text(
        `Modelo: ${budget.vehicle.brand} ${budget.vehicle.model}`,
        50,
        yPosition
      );
      yPosition += 12;
      if (budget.vehicle.year) {
        doc.text(`Ano: ${budget.vehicle.year}`, 50, yPosition);
        yPosition += 12;
      }
      if (budget.vehicle.plate) {
        doc.text(`Placa: ${budget.vehicle.plate}`, 50, yPosition);
        yPosition += 12;
      }
      yPosition += 20;
    }

    // Itens do orçamento
    doc.font("Helvetica-Bold").text("ITENS DO ORÇAMENTO:", 50, yPosition);
    yPosition += 25;

    // Header da tabela
    doc.font("Helvetica-Bold").fontSize(8);
    doc.text("CÓDIGO", 50, yPosition);
    doc.text("DESCRIÇÃO", 100, yPosition);
    doc.text("QTD", 350, yPosition);
    doc.text("PREÇO UNIT.", 400, yPosition);
    doc.text("TOTAL", 480, yPosition);
    yPosition += 15;

    doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
    yPosition += 10;

    // Itens
    doc.font("Helvetica").fontSize(8);
    budget.items.forEach((item, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }

      const product = item.product;
      doc.text(product.code, 50, yPosition);
      doc.text(product.name, 100, yPosition, { width: 240 });
      doc.text(item.quantity.toString(), 350, yPosition, {
        width: 40,
        align: "right",
      });
      doc.text(`R$ ${item.unitPrice.toFixed(2)}`, 400, yPosition, {
        width: 70,
        align: "right",
      });
      doc.text(`R$ ${item.total.toFixed(2)}`, 480, yPosition, {
        width: 70,
        align: "right",
      });

      yPosition += 20;
    });

    yPosition += 10;
    doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
    yPosition += 20;

    // Totais
    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("SUBTOTAL:", 400, yPosition, { width: 70, align: "right" });
    doc.text(`R$ ${budget.subtotal.toFixed(2)}`, 480, yPosition, {
      width: 70,
      align: "right",
    });
    yPosition += 15;

    if (budget.discount > 0) {
      doc.text("DESCONTO:", 400, yPosition, { width: 70, align: "right" });
      doc.text(`- R$ ${budget.discount.toFixed(2)}`, 480, yPosition, {
        width: 70,
        align: "right",
      });
      yPosition += 15;
    }

    doc.text("TOTAL:", 400, yPosition, { width: 70, align: "right" });
    doc.text(`R$ ${budget.total.toFixed(2)}`, 480, yPosition, {
      width: 70,
      align: "right",
    });
    yPosition += 30;

    // Observações
    if (budget.notes) {
      doc.font("Helvetica-Bold").text("OBSERVAÇÕES:", 50, yPosition);
      doc.font("Helvetica");
      yPosition += 15;
      doc.text(budget.notes, 50, yPosition, { width: 500 });
      yPosition += 30;
    }

    // Rodapé
    doc
      .fontSize(8)
      .text(
        "Este orçamento foi gerado automaticamente pelo sistema AutoPeças Pro",
        50,
        750,
        { align: "center" }
      );

    doc.end();

    writeStream.on("finish", () => {
      // Atualizar URL do PDF no orçamento
      budget.pdfUrl = `/uploads/budgets/${budget.budgetNumber}.pdf`;
      budget.save();

      res.json({
        success: true,
        message: "PDF gerado com sucesso",
        data: {
          pdfUrl: budget.pdfUrl,
        },
      });
    });
  } catch (error) {
    console.error("Erro ao gerar PDF:", error);
    res.status(500).json({
      success: false,
      message: "Erro ao gerar PDF",
    });
  }
};

// Helper function para texto do status
function getStatusText(status) {
  const statusMap = {
    draft: "Rascunho",
    sent: "Enviado",
    approved: "Aprovado",
    rejected: "Rejeitado",
    expired: "Expirado",
    converted: "Convertido",
  };
  return statusMap[status] || status;
}
