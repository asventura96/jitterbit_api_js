// src/database/index.js

const Sequelize = require('sequelize');
const Order = require('../models/Order');
const Item = require('../models/Item');

// Configuração da conexão SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false, // Desabilita logs de SQL no console
});

// Inicialização dos Models
Order.init(sequelize);
Item.init(sequelize);

// Definição de Associações (Relacionamento 1:N)
Order.hasMany(Item, { foreignKey: 'orderId', sourceKey: 'orderId', as: 'items' });
Item.belongsTo(Order, { foreignKey: 'orderId', targetKey: 'orderId' });

module.exports = sequelize;