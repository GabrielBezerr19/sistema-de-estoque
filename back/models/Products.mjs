const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Nome do produto é obrigatório"],
      trim: true,
      maxlength: [200, "Nome não pode ter mais de 200 caracteres"],
    },
    code: {
      type: String,
      required: [true, "Código do produto é obrigatório"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [1000, "Descrição não pode ter mais de 1000 caracteres"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Categoria é obrigatória"],
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: [true, "Fornecedor é obrigatório"],
    },
    brand: {
      type: String,
      required: [true, "Marca é obrigatória"],
      trim: true,
    },
    model: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantidade é obrigatória"],
      min: [0, "Quantidade não pode ser negativa"],
      default: 0,
    },
    minQuantity: {
      type: Number,
      required: [true, "Quantidade mínima é obrigatória"],
      min: [0, "Quantidade mínima não pode ser negativa"],
      default: 5,
    },
    costPrice: {
      type: Number,
      required: [true, "Preço de custo é obrigatório"],
      min: [0, "Preço de custo não pode ser negativo"],
    },
    salePrice: {
      type: Number,
      required: [true, "Preço de venda é obrigatório"],
      min: [0, "Preço de venda não pode ser negativo"],
    },
    profitMargin: {
      type: Number,
      default: 0,
    },
    images: [
      {
        url: String,
        filename: String,
        isMain: {
          type: Boolean,
          default: false,
        },
      },
    ],
    specifications: {
      weight: Number,
      dimensions: {
        length: Number,
        width: Number,
        height: Number,
      },
      compatibility: [String],
      warranty: {
        type: Number,
        default: 0,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lowStockAlert: {
      type: Boolean,
      default: false,
    },
    lastRestock: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes para melhor performance
productSchema.index({ code: 1 });
productSchema.index({ category: 1 });
productSchema.index({ supplier: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ lowStockAlert: 1 });
productSchema.index({ isActive: 1 });

// Calcular margem de lucro antes de salvar
productSchema.pre("save", function (next) {
  if (this.costPrice && this.salePrice) {
    this.profitMargin =
      ((this.salePrice - this.costPrice) / this.costPrice) * 100;
  }

  // Verificar alerta de estoque baixo
  this.lowStockAlert = this.quantity <= this.minQuantity;

  next();
});

// Virtual para status do estoque
productSchema.virtual("stockStatus").get(function () {
  if (this.quantity === 0) return "out-of-stock";
  if (this.quantity <= this.minQuantity) return "low-stock";
  return "in-stock";
});

// Método para atualizar quantidade
productSchema.methods.updateQuantity = async function (
  newQuantity,
  reason = "adjustment"
) {
  const oldQuantity = this.quantity;
  this.quantity = newQuantity;
  this.lowStockAlert = newQuantity <= this.minQuantity;

  if (newQuantity > oldQuantity) {
    this.lastRestock = new Date();
  }

  await this.save();

  // Criar registro no histórico (implementar se necessário)
  return this;
};

module.exports = mongoose.model("Product", productSchema);
