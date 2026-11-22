import Model from "./Model.js"

export default class Resource extends Model {
    constructor(id, type, name, emoji, crafter = null) {
        super(id)
        this.type = type
        this.name = name
        this.emoji = emoji
        this.crafter = crafter
    }

    toObject() {
        return {
            ...super.toObject(),
            type: this.type,
            name: this.name,
            emoji: this.emoji,
            crafter: this.crafter,
        }
    }

    equals(resource) {
        return super.equals(resource)
            && this.type === resource.type
            && this.name === resource.name
            && this.emoji === resource.emoji
    }

    clone() {
        return new Resource(
            this.id,
            this.type,
            this.name,
            this.emoji,
            this.crafter?.clone() || null
        )
    }
}
