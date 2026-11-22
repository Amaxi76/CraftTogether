export default class Dao {
    
    constructor(connection) {
        if (new.target === Dao) {
            throw new Error("Dao is an abstract class");
        }
        this.connection = connection
    }

    async count() {
        throw new Error("Dao.count is an abstract method")
    }

    async exists(model) {
        return (await this.find(model)) !== null
    }

    async find(model) {
        return await this.findById(model.id)
    }

    async findById(id) {
        throw new Error("Dao.findById is an abstract method")
    }

    async findAll() {
        throw new Error("Dao.findAll is an abstract method")
    }

    async upsert(model) {
        if (await this.exists(model)) {
            await this.update(model)
        } else {
            await this.insert(model)
        }
    }

    async insert(model) {
        throw new Error("Dao.insert is an abstract method")
    }

    async update(model) {
        throw new Error("Dao.update is an abstract method")
    }

    async delete(model) {
        throw new Error("Dao.delete is an abstract method")
    }
}
