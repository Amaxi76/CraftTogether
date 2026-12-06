class CraftTogetherError extends Error {
	
	/**
	 * 
	 * @param {number} status
	 * @param {string} message
	 * @param {Record<string, string>} detail
	 */
	constructor(status, message, detail = null) {
		super(message);
		this.status = status;
		this.detail = detail;
	}
}

export default CraftTogetherError;