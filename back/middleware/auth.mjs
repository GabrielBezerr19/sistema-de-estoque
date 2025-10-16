const jwt = require("jsonwebtoken");
const User = require("../models/User.mjs");

const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token de acesso não fornecido",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "fallback-secret"
    );
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token inválido - usuário não encontrado",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Usuário desativado",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Erro de autenticação:", error);
    res.status(401).json({
      success: false,
      message: "Token inválido",
    });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: "Acesso negado - requer permissão de administrador",
    });
  }
};

const managerOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "manager")) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: "Acesso negado - permissão insuficiente",
    });
  }
};

module.exports = { auth, admin, managerOrAdmin };
