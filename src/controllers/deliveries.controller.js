import deliveriesService from '../services/deliveries.service.js';
import { getPagination } from '../utils/pagination.js';

class DeliveriesController {

    async findAll(req, res, next) {
        try {
            const pagination = getPagination(req.query);
            const result = await deliveriesService.findAll({}, pagination);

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
            const delivery = await deliveriesService.findById(req.params.id);
            res.json({ status: 'success', payload: delivery });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const newDelivery = await deliveriesService.create(req.body);
            res.status(201).json({ status: 'success', payload: newDelivery });
        } catch (error) {
            next(error);
        }
    }

    // POST /api/deliveries/:id/proofs (multipart/form-data: archivo en "proof")
    async uploadProof(req, res, next) {
        try {
            const updatedDelivery = await deliveriesService.addProof(req.params.id, req.file);
            res.status(201).json({ status: 'success', message: 'Comprobante cargado correctamente', payload: updatedDelivery });
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const updatedDelivery = await deliveriesService.update(req.params.id, req.body);
            res.json({ status: 'success', payload: updatedDelivery });
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            await deliveriesService.delete(req.params.id);
            res.json({ status: 'success', message: 'Entrega eliminada' });
        } catch (error) {
            next(error);
        }
    }
}

export default new DeliveriesController();
