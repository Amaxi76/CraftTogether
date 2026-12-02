import { Database } from "sqlite3";

class Controller {

    /**
     * @param {Database} connection 
     */
    constructor(connection) {
        if (new.target === Controller) {
            throw new Error("Controller is an abstract class")
        }
        this.connection = connection
    }
}

export default Controller