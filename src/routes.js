// src/routes.js

const express = require('express');
const routes = express.Router();
const OrderController = require('./controllers/OrderController');

// Criação de novos pedidos
routes.post('/order', OrderController.create);

// Busca de pedido por ID
routes.get('/order/:id', OrderController.getById);

// Listagem geral de pedidos
routes.get('/orders/list', OrderController.list);

module.exports = routes;