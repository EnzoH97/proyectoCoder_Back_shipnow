import Delivery from '../models/delivery.model.js';

class DeliveriesRepository {

    async findAll(filter = {}, { skip = 0, limit = 10 } = {}) {
        const [data, total] = await Promise.all([
            Delivery.find(filter)
                .populate('order')
                .populate('driver', 'firstName lastName email')
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit),
            Delivery.countDocuments(filter)
        ]);

        return { data, total };
    }

    async findById(id) {
        return Delivery.findById(id)
        .populate('order')
        .populate('driver', 'firstName lastName email');
    }

    async insertMany(docs) {
        return Delivery.insertMany(docs);
    }

    async create(deliveryData) {
        return Delivery.create(deliveryData);
    }

    async update(id, deliveryData) {
        return Delivery.findByIdAndUpdate(id, deliveryData, { new: true });
    }

    async addProof(id, proof) {
        return Delivery.findByIdAndUpdate(id, { $push: { proofs: proof } }, { new: true, runValidators: true })
        .populate('order')
        .populate('driver', 'firstName lastName email');
    }

    async delete(id) {
        return Delivery.findByIdAndDelete(id);
    }
}

export default new DeliveriesRepository();
