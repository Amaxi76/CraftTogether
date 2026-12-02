import { Database } from "sqlite3";

class Validator {

    /**
     * @param {Database} connection 
     */
    constructor(connection) {
        if (new.target === Validator) {
            throw new Error("Validator is an abstract class")
        }
        this.connection = connection
    }
}

export default Validator