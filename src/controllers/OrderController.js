// src/controllers/OrderController.js

const Order = require('../models/Order');
const Item = require('../models/Item');
const sequelize = require('../database/index');

module.exports = {
  /**
   * Cria um novo pedido com seus itens associados.
   * Realiza o mapeamento de campos (PT-BR -> EN) e garante atomicidade via transaction.
   */
  async create(req, res) {
    const t = await sequelize.transaction();

    try {
      const { numeroPedido, valorTotal, dataCriacao, items } = req.body;

      // Validação de entrada
      if (!numeroPedido || !items || items.length === 0) {
        throw new Error('Payload inválido: numeroPedido e items são obrigatórios.');
      }

      // Transformação de dados (Data Mapping): Input PT-BR -> Schema EN
      const itemsMapped = items.map(item => ({
        productId: parseInt(item.idItem),
        quantity: item.quantidadeItem,
        price: item.valorItem
      }));

      // Persistência do Pedido e Itens
      const order = await Order.create({
        orderId: numeroPedido,
        value: valorTotal,
        creationDate: dataCriacao,
        items: itemsMapped
      }, {
        include: ['items'], // Associa os itens na criação
        transaction: t      // Vincula à transação ativa
      });

      await t.commit();

      return res.status(201).json(order);

    } catch (error) {
      await t.rollback();
      
      // Tratamento para duplicidade de chave primária
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ error: 'Conflito: Este pedido já existe.' });
      }

      console.error('Order creation error:', error);
      return res.status(400).json({ error: error.message || 'Erro ao processar o pedido.' });
    }
  },

  /**
   * Busca um pedido pelo ID personalizado (orderId).
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      const order = await Order.findOne({
        where: { orderId: id },
        include: ['items']
      });

      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado.' });
      }

      return res.status(200).json(order);

    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  /**
   * Lista todos os pedidos cadastrados.
   */
  async list(req, res) {
    try {
      const orders = await Order.findAll({
        include: ['items']
      });
      return res.status(200).json(orders);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar registros.' });
    }
  }
};