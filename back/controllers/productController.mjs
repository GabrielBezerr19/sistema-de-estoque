const Product = require("../models/Product");
const Category = require("../models/Category.mjs");
const Supplier = require("../models/Supplier.mjs");

// @desc    Obter todos os produtos
// @route   GET /api/products
// @access  Private
exports.getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      supplier,
      brand,
      minPrice,
      maxPrice,
      lowStock,
      sortBy = "name",
      sortOrder = "asc",
    } = req.query;

    // Construir filtros
    const filter = { isActive: true };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;
    if (supplier) filter.supplier = supplier;
    if (brand) filter.brand = { $regex: brand, $options: "i" };
    if (minPrice || maxPrice) {
      filter.salePrice = {};
      if (minPrice) filter.salePrice.$gte = parseFloat(minPrice);
      if (maxPrice) filter.salePrice.$lte = parseFloat(maxPrice);
    }
    if (lowStock === "true") filter.lowStockAlert = true;

    // Ordenação
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Paginação
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("supplier", "name")
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Product.countDocuments(filter);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        products,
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
    console.error("Erro ao buscar produtos:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Obter produto por ID
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name description")
      .populate("supplier", "name email phone");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produto não encontrado",
      });
    }

    res.json({
      success: true,
      data: { product },
    });
  } catch (error) {
    console.error("Erro ao buscar produto:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Criar novo produto
// @route   POST /api/products
// @access  Private/ManagerOrAdmin
exports.createProduct = async (req, res) => {
  try {
    const productData = req.body;

    // Verificar se código já existe
    const existingProduct = await Product.findOne({ code: productData.code });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Já existe um produto com este código",
      });
    }

    // Verificar se categoria existe
    const category = await Category.findById(productData.category);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Categoria não encontrada",
      });
    }

    // Verificar se fornecedor existe
    const supplier = await Supplier.findById(productData.supplier);
    if (!supplier) {
      return res.status(400).json({
        success: false,
        message: "Fornecedor não encontrado",
      });
    }

    const product = await Product.create(productData);

    // Atualizar contagem de produtos na categoria
    await category.updateProductsCount();

    res.status(201).json({
      success: true,
      message: "Produto criado com sucesso",
      data: { product },
    });
  } catch (error) {
    console.error("Erro ao criar produto:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Dados de entrada inválidos",
        errors,
      });
    }

    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Atualizar produto
// @route   PUT /api/products/:id
// @access  Private/ManagerOrAdmin
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produto não encontrado",
      });
    }

    // Verificar se código já existe (se foi alterado)
    if (req.body.code && req.body.code !== product.code) {
      const existingProduct = await Product.findOne({ code: req.body.code });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: "Já existe um produto com este código",
        });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("category supplier");

    res.json({
      success: true,
      message: "Produto atualizado com sucesso",
      data: { product: updatedProduct },
    });
  } catch (error) {
    console.error("Erro ao atualizar produto:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Deletar produto (soft delete)
// @route   DELETE /api/products/:id
// @access  Private/ManagerOrAdmin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produto não encontrado",
      });
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    // Atualizar contagem na categoria
    const category = await Category.findById(product.category);
    if (category) {
      await category.updateProductsCount();
    }

    res.json({
      success: true,
      message: "Produto deletado com sucesso",
    });
  } catch (error) {
    console.error("Erro ao deletar produto:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Atualizar estoque
// @route   PATCH /api/products/:id/stock
// @access  Private/ManagerOrAdmin
exports.updateStock = async (req, res) => {
  try {
    const { quantity, reason } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produto não encontrado",
      });
    }

    await product.updateQuantity(quantity, reason);

    res.json({
      success: true,
      message: "Estoque atualizado com sucesso",
      data: { product },
    });
  } catch (error) {
    console.error("Erro ao atualizar estoque:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Obter produtos com estoque baixo
// @route   GET /api/products/alerts/low-stock
// @access  Private
exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      lowStockAlert: true,
      isActive: true,
    })
      .populate("category", "name")
      .populate("supplier", "name")
      .sort({ quantity: 1 });

    res.json({
      success: true,
      data: { products },
    });
  } catch (error) {
    console.error("Erro ao buscar produtos com estoque baixo:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};

// @desc    Obter estatísticas de produtos
// @route   GET /api/products/stats/overview
// @access  Private
exports.getProductStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockCount = await Product.countDocuments({
      lowStockAlert: true,
      isActive: true,
    });
    const outOfStockCount = await Product.countDocuments({
      quantity: 0,
      isActive: true,
    });

    // Produtos mais vendidos (será implementado com histórico de vendas)
    const totalInventoryValue = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ["$quantity", "$costPrice"] } },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockCount,
        outOfStockCount,
        totalInventoryValue: totalInventoryValue[0]?.totalValue || 0,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
};
