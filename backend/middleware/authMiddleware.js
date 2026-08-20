const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            console.log("AUTH ERROR: Token not found");

            return res.status(401).json({
                authenticated: false,
                message: 'Authentication required'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        console.error(
            "AUTH MIDDLEWARE ERROR:",
            error.message
        );

        return res.status(401).json({
            authenticated: false,
            message: 'Invalid or expired authentication token'
        });
    }
};

module.exports = authMiddleware;