import User from '../models/user.model.js';

class UsersRepository {

    async findAll(filter = {}, { skip = 0, limit = 10 } = {}) {
        const [data, total] = await Promise.all([
            User.find(filter)
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter)
        ]);

        return { data, total };
    }

    async findById(id) {
        return User.findById(id);
    }

    async findByEmail(email) {
        return User.findOne({ email });
    }

    async insertMany(users) {
        return User.insertMany(users);
    }

    async create(userData) {
        return User.create(userData);
    }

    async update(id, userData) {
        return User.findByIdAndUpdate(id, userData, { new: true });
    }

    async addDocument(id, document) {
        return User.findByIdAndUpdate(id, { $push: { documents: document } }, { new: true, runValidators: true });
    }

    async delete(id) {
        return User.findByIdAndDelete(id);
    }
}

export default new UsersRepository();
