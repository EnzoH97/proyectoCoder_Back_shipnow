import usersService from '../services/users.service.js';
import { getPagination } from '../utils/pagination.js';

class UsersController {

    async findAll(req, res, next) {
        try {
            const pagination = getPagination(req.query);
            const result = await usersService.findAll(pagination);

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
            const user = await usersService.findById(req.params.id);
            res.json({ status: 'success', payload: user });
        } catch (error) {
            next(error);
        }
    }
    
    // POST /api/users/:id/documents (multipart/form-data: archivo en "document" y "type" opcional)
    async uploadDocument(req, res, next) {
        try {
            const updatedUser = await usersService.addDocument(req.params.id, req.file, req.body?.type);
            res.status(201).json({ status: 'success', message: 'Documento cargado correctamente', payload: updatedUser });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const newUser = await usersService.create(req.body);
            res.status(201).json({ status: 'success', payload: newUser });
        } catch (error) {
            next(error);
        }
    }
    
    async update(req, res, next) {
        try {
            const updatedUser = await usersService.update(req.params.id, req.body);
            res.json({ status: 'success', payload: updatedUser });
        } catch (error) {
            next(error);
        }
    }
    
    async delete(req, res, next) {
        try {
            await usersService.delete(req.params.id);
            res.json({ status: 'success', message: 'Usuario eliminado' });
        } catch (error) {
            next(error);
        }
    }
}

export default new UsersController();
