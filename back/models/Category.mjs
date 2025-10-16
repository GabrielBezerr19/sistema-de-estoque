const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Nome da categoria é obrigatório"],
      unique: true,
      trim: true,
      maxlength: [100, "Nome não pode ter mais de 100 caracteres"],
    },
    description: {
      type: String,
      maxlength: [500, "Descrição não pode ter mais de 500 caracteres"],
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    productsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Atualizar contagem de produtos
categorySchema.methods.updateProductsCount = async function () {
  const Product = mongoose.model("Product");
  const count = await Product.countDocuments({
    category: this._id,
    isActive: true,
  });
  this.productsCount = count;
  await this.save();
};

module.exports = mongoose.model("Category", categorySchema);
