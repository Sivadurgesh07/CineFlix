export interface Request extends Express.Request {
    user?: any; // Optional user property for authentication
}

export interface Response extends Express.Response {
    sendSuccess: (data: any) => void;
    sendError: (error: any) => void;
}

// Extend the Response interface with custom methods
Response.prototype.sendSuccess = function (data: any) {
    this.status(200).json({ success: true, data });
};

Response.prototype.sendError = function (error: any) {
    this.status(500).json({ success: false, error });
};