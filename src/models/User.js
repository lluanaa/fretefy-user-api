const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate : {
            notEmpty: { msg: "O nome é obrigatório." }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: { msg: "E-mail inválido." },
            notEmpty: { msg: "O e-mail é obrigatório." }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: {
            args: [6, 100], msg: "A senha deve ter pelo menos 6 caracteres." },
            notEmpty: { msg: "A senha é obrigatória." }
        }
    },
    documentType: {
        type: DataTypes.ENUM('CPF', 'PASSPORT', 'RG', 'RNE', 'DNI', 'OTHER'),
        allowNull: false,
        defaultValue: 'CPF'
    },
    documentNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Número do documento é obrigatório"
            },
            isvalidDocument(value) {
                if (this.documentType === 'CPF') {
                    const cpfRegex = /^\d{3}\.\d{3}\.\d{3}\-\d{2}$/;
                    if (!cpfRegex.test(value)) {
                        throw new Error('CPF inválido. Formato esperado: 000.000.000-00');
                    }
                }
            },
        }
    },
    country: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'BR'
    },
    phoneNumber: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    timestamps: true,
    tableName: 'users',
    defaultScope: {
        attributes: { exclude: ['password'] }
    },
    scopes: {
        withPassword: { attributes: { include: ['password'] } }
    },
    hooks: {
        beforeCreate: async (user) => {
            user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        }
    }
});

User.prototype.validatePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
};

module.exports = User;