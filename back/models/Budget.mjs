const mongoose = require("mongoose");

const budgetItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantidade deve ser pelo menos 1"],
  },
  unitPrice: {
    type: Number,
    required: true,
    min: [0, "Preço unitário não pode ser negativo"],
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, "Desconto não pode ser negativo"],
  },
  total: {
    type: Number,
    required: true,
    min: [0, "Total não pode ser negativo"],
  },
});

const budgetSchema = new mongoose.Schema(
  {
    budgetNumber: {
      type: String,
      unique: true,
      required: true,
    },
    client: {
      name: {
        type: String,
        required: [true, "Nome do cliente é obrigatório"],
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: [true, "Telefone do cliente é obrigatório"],
        trim: true,
      },
      document: {
        type: String, // CPF/CNPJ
        trim: true,
      },
      address: {
        street: String,
        number: String,
        complement: String,
        neighborhood: String,
        city: String,
        state: String,
        zipCode: String,
      },
    },
    vehicle: {
      brand: String,
      model: String,
      year: Number,
      plate: String,
      chassis: String,
    },
    items: [budgetItemSchema],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    validity: {
      type: Number, // dias
      default: 7,
    },
    status: {
      type: String,
      enum: ["draft", "sent", "approved", "rejected", "expired", "converted"],
      default: "draft",
    },
    notes: {
      type: String,
      maxlength: [1000, "Observações não podem ter mais de 1000 caracteres"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pdfUrl: {
      type: String,
      default: null,
    },
    convertedToOrder: {
      type: Boolean,
      default: false,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Gerar número do orçamento antes de salvar
budgetSchema.pre("save", async function (next) {
  if (this.isNew) {
    const Budget = mongoose.model("Budget");
    const count = await Budget.countDocuments();
    const year = new Date().getFullYear();
    this.budgetNumber = `ORC${year}${String(count + 1).padStart(5, "0")}`;
  }

  // Calcular totais
  if (this.items && this.items.length > 0) {
    this.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
    this.total = this.subtotal - this.discount;
  }

  next();
});

// Indexes
budgetSchema.index({ budgetNumber: 1 });
budgetSchema.index({ "client.name": "text", "client.email": "text" });
budgetSchema.index({ status: 1 });
budgetSchema.index({ createdBy: 1 });
budgetSchema.index({ createdAt: 1 });

// Método para adicionar item
budgetSchema.methods.addItem = function (
  product,
  quantity,
  unitPrice,
  discount = 0
) {
  const total = quantity * unitPrice - discount;

  this.items.push({
    product: product._id,
    quantity,
    unitPrice,
    discount,
    total,
  });
};

// Método para gerar PDF (será implementado no controller)
budgetSchema.methods.generatePDF = async function () {
  // Implementação da geração de PDF
  return `uploads/budgets/${this.budgetNumber}.pdf`;
};

module.exports = mongoose.model("Budget", budgetSchema);
