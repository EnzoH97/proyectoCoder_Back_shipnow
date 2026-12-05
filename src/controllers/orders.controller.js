import ordersService from '../services/orders.service.js';
import { getPagination } from '../utils/pagination.js';

class OrdersController {

    async findAll(req, res, next) {
        try {
            const pagination = getPagination(req.query);
            const result = await ordersService.findAll({}, pagination);

            res.json({
                status: 'success',
                payload: result.data,
                pagination: result.pagination
            });
        } catch (error) {
            next(error);
        }
    }
    
    async findById(req, res, next) {
        try {
            const order = await ordersService.findById(req.params.id);
            res.json({ status: 'success', payload: order });
        } catch (error) {
            next(error);
        }
    }
    
    async create(req, res, next) {
        try {
            const newOrder = await ordersService.create(req.body);
            res.status(201).json({ status: 'success', payload: newOrder });
        } catch (error) {
            next(error);
        }
    }
    
    async update(req, res, next) {
        try {
            const updatedOrder = await ordersService.update(req.params.id, req.body);
            res.json({ status: 'success', payload: updatedOrder });
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            await ordersService.delete(req.params.id);
            res.json({ status: 'success', message: 'Pedido eliminado' });
        } catch (error) {
            next(error);
        }
    }
}

export default new OrdersController();
