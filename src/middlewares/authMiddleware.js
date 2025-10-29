const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error: "Token de autenticação ausente",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    console.error("Erro no middleware de autenticação:", error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: "Token expirado",
        details: "Faça login novamente"
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: "Token inválido",
        details: "Token fornecido é inválido"
      });
    }

    return res.status(500).json({
      error: "Erro ao validar token",
      details: error.message,
    });
  }
};

module.exports = authMiddleware;
