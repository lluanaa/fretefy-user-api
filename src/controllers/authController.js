const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
};

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      documentType,
      documentNumber,
      country,
      phoneNumber,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Nome, e-mail e senha são obrigatórios.",
      });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        error: "E-mail já está cadastrado.",
      });
    }

    const normalizedCountry = (country || 'BR').toUpperCase();

    const newUser = await User.create({
      name,
      email,
      password,
      documentType,
      documentNumber,
      country: normalizedCountry,
      phoneNumber,
    });

    const token = generateToken(newUser.id);

    res.status(201).json({
      message: "Usuário registrado com sucesso.",
      user: newUser,
      token,
    });
  } catch (error) {
    console.error('Erro ao cadastrar usuário:', error);
    
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        error: error.errors.map(e => e.message).join(', ')
      });
    }

    res.status(500).json({ 
      error: 'Erro ao cadastrar usuário',
      details: error.message 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email e senha são obrigatórios' 
      });
    }

    const user = await User.scope('withPassword').findOne({ 
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        error: "Usuário ou senha incorretos.",
      });
    }

    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Usuário ou senha incorretos.",
      });
    }

    const token = generateToken(user.id);

    const userResponse = user.toJSON();

    res.status(200).json({
      message: "Usuário logado com sucesso.",
      user: userResponse,
      token,
    });
  } catch (error) {
    console.error('Erro ao logar usuário:', error);
    res.status(500).json({ 
      error: 'Erro ao logar usuário',
      details: error.message 
    });
  }
};
