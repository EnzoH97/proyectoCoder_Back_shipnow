import Order from '../models/order.model.js';

class OrdersRepository {
    
    async findAll(filter = {}, { skip = 0, limit = 10 } = {}) {
        const [data, total] = await Promise.all([
            Order.find(filter)
                .populate('customer', 'firstName lastName email')
                .populate('delivery')
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit),
            Order.countDocuments(filter)
        ]);

        return { data, total };
    }

    async findById(id) {
        return Order.findById(id)
        .populate('customer', 'firstName lastName email')
        .populate('delivery');
    }

    async insertMany(docs) {
        return Order.insertMany(docs);
    }

    async create(orderData) {
        return Order.create(orderData);
    }

    async update(id, orderData) {
        return Order.findByIdAndUpdate(id, orderData, { new: true });
    }
    
    async delete(id) {
        return Order.findByIdAndDelete(id);
    }
}

export default new OrdersRepository();
