const apiKeyMiddleware = (req, res, next) => {
    const apiKey = req.header('x-api-key');
    const VALID_API_KEY = 'cookwithai123';

    if (!apiKey || apiKey !== VALID_API_KEY) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid or missing API key'
        });
    }

    next();
};

module.exports = apiKeyMiddleware;
