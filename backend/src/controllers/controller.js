import sqlite3 from "sqlite3";

class Controller {

    /**
     * @param {sqlite3.Database} connection 
     */
    constructor(connection) {
        if (new.target === Controller) {
            throw new Error("Controller is an abstract class")
        }
        this.connection = connection
    }
}

export default Controller