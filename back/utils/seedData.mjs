const mongoose = require("mongoose");
const User = require("../models/User.mjs");
const Category = require("../models/Category.mjs");
const Supplier = require("../models/Supplier.mjs");
const Product = require("../models/Product");
require("dotenv").config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Limpar coleções existentes
    await User.deleteMany({});
    await Category.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});

    // Criar usuário admin
    const adminUser = await User.create({
      name: "Administrador",
      email: "admin@autopecas.com",
      password: "123456",
      role: "admin",
      phone: "(11) 99999-9999",
    });

    // Criar categorias
    const categories = await Category.create([
      { name: "Freios", description: "Sistema de freios e componentes" },
      { name: "Filtros", description: "Filtros de óleo, ar, combustível" },
      { name: "Motor", description: "Componentes do motor" },
      { name: "Suspensão", description: "Sistema de suspensão" },
      { name: "Elétrica", description: "Sistema elétrico e baterias" },
    ]);

    // Criar fornecedores
    const suppliers = await Supplier.create([
      {
        name: "Fornecedor A Ltda",
        email: "vendas@fornecedora.com",
        phone: "(11) 3333-3333",
        address: {
          street: "Rua das Indústrias",
          number: "100",
          neighborhood: "Centro",
          city: "São Paulo",
          state: "SP",
          zipCode: "01001-000",
        },
        contactPerson: {
          name: "João Silva",
          position: "Vendedor",
          phone: "(11) 99999-8888",
          email: "joao@fornecedora.com",
        },
      },
      {
        name: "Distribuidora B S/A",
        email: "contato@distribuidorab.com",
        phone: "(11) 4444-4444",
        address: {
          street: "Av. Comercial",
          number: "500",
          neighborhood: "Jardim Industrial",
          city: "São Paulo",
          state: "SP",
          zipCode: "02002-000",
        },
        contactPerson: {
          name: "Maria Santos",
          position: "Gerente",
          phone: "(11) 99999-7777",
          email: "maria@distribuidorab.com",
        },
      },
    ]);

    // Criar produtos
    const products = await Product.create([
      {
        name: "Pastilha de Freio Dianteira",
        code: "PFD001",
        description: "Pastilha de freio para eixo dianteiro",
        category: categories[0]._id,
        supplier: suppliers[0]._id,
        brand: "Bosch",
        model: "Universal",
        quantity: 45,
        minQuantity: 50,
        costPrice: 45.9,
        salePrice: 89.9,
      },
      {
        name: "Filtro de Óleo",
        code: "FO002",
        description: "Filtro de óleo para motor",
        category: categories[1]._id,
        supplier: suppliers[1]._id,
        brand: "Mann Filter",
        model: "W 711/80",
        quantity: 12,
        minQuantity: 20,
        costPrice: 12.5,
        salePrice: 24.9,
      },
      {
        name: "Vela de Ignição",
        code: "VI003",
        description: "Vela de ignição para motores",
        category: categories[2]._id,
        supplier: suppliers[0]._id,
        brand: "NGK",
        model: "BKR6E",
        quantity: 89,
        minQuantity: 30,
        costPrice: 8.9,
        salePrice: 18.5,
      },
      {
        name: "Amortecedor Dianteiro",
        code: "AD004",
        description: "Amortecedor para eixo dianteiro",
        category: categories[3]._id,
        supplier: suppliers[1]._id,
        brand: "Monroe",
        model: "Reflex",
        quantity: 25,
        minQuantity: 10,
        costPrice: 120.0,
        salePrice: 249.9,
      },
      {
        name: "Bateria 60Ah",
        code: "BT005",
        description: "Bateria automotiva 60 Amperes",
        category: categories[4]._id,
        supplier: suppliers[0]._id,
        brand: "Moura",
        model: "M60",
        quantity: 8,
        minQuantity: 5,
        costPrice: 280.0,
        salePrice: 450.0,
      },
    ]);

    // Atualizar contagem de produtos nas categorias
    for (const category of categories) {
      await category.updateProductsCount();
    }

    console.log("✅ Dados iniciais criados com sucesso!");
    console.log(`👤 Usuário admin: admin@autopecas.com / 123456`);
    console.log(`📦 ${products.length} produtos criados`);
    console.log(`🏷️ ${categories.length} categorias criadas`);
    console.log(`🏢 ${suppliers.length} fornecedores criados`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Erro ao criar dados iniciais:", error);
    process.exit(1);
  }
};

seedData();
