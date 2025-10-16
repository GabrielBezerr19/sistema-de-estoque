import express from "express";
import { db } from "../server.mjs";

const router = express.Router();

// GET /api/products - Listar todos os produtos
router.get("/", (req, res) => {
  const { search, category, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT 
      p.*,
      c.name as category_name,
      s.name as supplier_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    WHERE p.is_active = 1
  `;
  let params = [];

  if (search) {
    query += " AND (p.name LIKE ? OR p.code LIKE ? OR p.description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (category) {
    query += " AND c.name = ?";
    params.push(category);
  }

  query += " ORDER BY p.created_at DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error("Erro ao buscar produtos:", err);
      return res.status(500).json({ error: "Erro interno do servidor" });
    }

    // Contar total para paginação
    let countQuery =
      "SELECT COUNT(*) as total FROM products p WHERE p.is_active = 1";
    let countParams = [];

    if (search) {
      countQuery +=
        " AND (p.name LIKE ? OR p.code LIKE ? OR p.description LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        console.error("Erro ao contar produtos:", err);
        return res.status(500).json({ error: "Erro interno do servidor" });
      }

      res.json({
        products: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult.total,
          totalPages: Math.ceil(countResult.total / limit),
        },
      });
    });
  });
});

// GET /api/products/:id - Buscar produto por ID
router.get("/:id", (req, res) => {
  const query = `
    SELECT 
      p.*,
      c.name as category_name,
      s.name as supplier_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    WHERE p.id = ? AND p.is_active = 1
  `;

  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      console.error("Erro ao buscar produto:", err);
      return res.status(500).json({ error: "Erro interno do servidor" });
    }

    if (!row) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }

    res.json({ product: row });
  });
});

// POST /api/products - Criar novo produto
router.post("/", (req, res) => {
  const {
    name,
    code,
    description,
    category_id,
    supplier_id,
    brand,
    model,
    quantity,
    min_quantity,
    cost_price,
    sale_price,
    barcode,
    weight,
    dimensions,
    compatibility,
    warranty_months,
  } = req.body;

  // Calcular margem de lucro
  const profit_margin = ((sale_price - cost_price) / cost_price) * 100;
  const low_stock_alert = quantity <= min_quantity;

  const query = `
    INSERT INTO products (
      name, code, description, category_id, supplier_id, brand, model,
      quantity, min_quantity, cost_price, sale_price, profit_margin,
      barcode, weight, dimensions, compatibility, warranty_months, low_stock_alert
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    name,
    code,
    description,
    category_id,
    supplier_id,
    brand,
    model,
    quantity,
    min_quantity,
    cost_price,
    sale_price,
    profit_margin,
    barcode,
    weight,
    dimensions,
    compatibility,
    warranty_months,
    low_stock_alert,
  ];

  db.run(query, params, function (err) {
    if (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return res
          .status(400)
          .json({ error: "Já existe um produto com este código" });
      }
      console.error("Erro ao criar produto:", err);
      return res.status(500).json({ error: "Erro interno do servidor" });
    }

    // Buscar produto criado
    db.get("SELECT * FROM products WHERE id = ?", [this.lastID], (err, row) => {
      if (err) {
        console.error("Erro ao buscar produto criado:", err);
        return res.status(500).json({ error: "Erro interno do servidor" });
      }

      res.status(201).json({
        message: "Produto criado com sucesso",
        product: row,
      });
    });
  });
});

// PUT /api/products/:id - Atualizar produto
router.put("/:id", (req, res) => {
  const {
    name,
    code,
    description,
    category_id,
    supplier_id,
    brand,
    model,
    quantity,
    min_quantity,
    cost_price,
    sale_price,
    barcode,
    weight,
    dimensions,
    compatibility,
    warranty_months,
  } = req.body;

  const profit_margin = ((sale_price - cost_price) / cost_price) * 100;
  const low_stock_alert = quantity <= min_quantity;

  const query = `
    UPDATE products SET
      name = ?, code = ?, description = ?, category_id = ?, supplier_id = ?,
      brand = ?, model = ?, quantity = ?, min_quantity = ?, cost_price = ?,
      sale_price = ?, profit_margin = ?, barcode = ?, weight = ?,
      dimensions = ?, compatibility = ?, warranty_months = ?, low_stock_alert = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  const params = [
    name,
    code,
    description,
    category_id,
    supplier_id,
    brand,
    model,
    quantity,
    min_quantity,
    cost_price,
    sale_price,
    profit_margin,
    barcode,
    weight,
    dimensions,
    compatibility,
    warranty_months,
    low_stock_alert,
    req.params.id,
  ];

  db.run(query, params, function (err) {
    if (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return res
          .status(400)
          .json({ error: "Já existe um produto com este código" });
      }
      console.error("Erro ao atualizar produto:", err);
      return res.status(500).json({ error: "Erro interno do servidor" });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }

    res.json({ message: "Produto atualizado com sucesso" });
  });
});

// DELETE /api/products/:id - Deletar produto (soft delete)
router.delete("/:id", (req, res) => {
  db.run(
    "UPDATE products SET is_active = 0 WHERE id = ?",
    [req.params.id],
    function (err) {
      if (err) {
        console.error("Erro ao deletar produto:", err);
        return res.status(500).json({ error: "Erro interno do servidor" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Produto não encontrado" });
      }

      res.json({ message: "Produto deletado com sucesso" });
    }
  );
});

// GET /api/products/stats/overview - Estatísticas
router.get("/stats/overview", (req, res) => {
  const queries = {
    totalProducts: "SELECT COUNT(*) as total FROM products WHERE is_active = 1",
    lowStock:
      "SELECT COUNT(*) as total FROM products WHERE low_stock_alert = 1 AND is_active = 1",
    outOfStock:
      "SELECT COUNT(*) as total FROM products WHERE quantity = 0 AND is_active = 1",
    totalValue:
      "SELECT SUM(quantity * cost_price) as total FROM products WHERE is_active = 1",
  };

  db.get(queries.totalProducts, (err, totalResult) => {
    if (err) return res.status(500).json({ error: "Erro interno" });

    db.get(queries.lowStock, (err, lowStockResult) => {
      if (err) return res.status(500).json({ error: "Erro interno" });

      db.get(queries.outOfStock, (err, outOfStockResult) => {
        if (err) return res.status(500).json({ error: "Erro interno" });

        db.get(queries.totalValue, (err, valueResult) => {
          if (err) return res.status(500).json({ error: "Erro interno" });

          res.json({
            totalProducts: totalResult.total,
            lowStockCount: lowStockResult.total,
            outOfStockCount: outOfStockResult.total,
            totalInventoryValue: valueResult.total || 0,
          });
        });
      });
    });
  });
});

export default router;
