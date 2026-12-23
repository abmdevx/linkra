export default class ApiResponse {
    constructor(statusCode, data, message) {
        this.success = statusCode < 400;
        this.data = data;
        if (message) this.message = message;
    }
}