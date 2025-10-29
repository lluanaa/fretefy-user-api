const User = require("../models/User");
const { Op } = require("sequelize");

exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.userId);
        
        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Erro ao buscar usuário:', error);
        res.status(500).json({ 
            error: 'Erro ao buscar dados do usuário',
            details: error.message 
        });
    }
};

exports.getUsers = async (req, res) => {
  try {
    const { name, email, page = 1, limit = 10 } = req.query;

    const where = {};

    if (name) {
      where.name = { [Op.iLike]: `%${name}%` };
    }

    if (email) {
      where.email = { [Op.iLike]: `%${email}%` };
    }

    const offset = (page - 1) * limit;

    const { count, rows: users } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["createdAt", "DESC"]],
    });

    res.json({
      total: count,
      users,
    });
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    res.status(500).json({
      error: "Erro ao buscar usuários",
      details: error.message,
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ error: "Usuário nao encontrado" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);
    res.status(500).json({
      error: "Erro ao buscar usuário",
      details: error.message,
    });
  }
};

exports.getUsersByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const users = await User.findAll({
      where: { country: country.toUpperCase() },
      order: [["name", "ASC"]],
    });

    if (!users || users.length === 0) {
      return res.status(404).json({ error: "Usuários não encontrados" });
    }

    res.json({
      country: country.toUpperCase(),
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    res.status(500).json({
      error: "Erro ao buscar usuários",
      details: error.message,
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phoneNumber, documentType, documentNumber, country } =
      req.body;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ error: "Usuário nao encontrado" });
    }

    if (req.userId !== id) {
      return res.status(403).json({
        error: "Você não pode atualizar dados de outro usuário.",
      });
    }

  const updateData = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (phoneNumber) updateData.phoneNumber = phoneNumber;
  if (documentType) updateData.documentType = documentType;
  if (documentNumber) updateData.documentNumber = documentNumber;
  if (country) updateData.country = country.toUpperCase();

    await user.update(updateData);

    res.json({
      message: "Usuário atualizado com sucesso",
      user,
    });
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        error: error.errors.map((e) => e.message).join(", "),
      });
    }

    res.status(500).json({
      error: "Erro ao atualizar usuário",
      details: error.message,
    });
  }
};

exports.getUsersByDocumentType = async (req, res) => {
  try {
    const { type } = req.params;
    const users = await User.findAll({
      where: {
        documentType: type.toUpperCase()
      }
    });
    
    res.json(users);
  } catch (error) {
    console.error('Erro ao buscar usuários por tipo de documento:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar usuários',
      details: error.message 
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    if (req.userId !== id) {
      return res.status(403).json({
        error: "Você não tem permissão para deletar este usuário",
      });
    }

    await user.destroy();

    res.json({ message: "Usuário deletado com sucesso" });
  } catch (error) {
    console.error("Erro ao deletar usuário:", error);
    res.status(500).json({
      error: "Erro ao deletar usuário",
      details: error.message,
    });
  }
};
