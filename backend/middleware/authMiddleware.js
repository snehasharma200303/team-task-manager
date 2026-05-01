const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes middleware
const protect = async (req, res, next) => {
    let token;

    // Check if Bearer token is provided in headers
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Extract token from header
            token = req.headers.authorization.split(' ')[1];

            // Decode and verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_for_local_dev');

            // Bind user data to the request object (excluding password)
            req.user = await User.findById(decoded.id).select('-password');

            next();
        } catch (error) {
            console.error('JWT Verification failed:', error.message);
            res.status(401);
            next(new Error('Not authorized, token failed'));
        }
    }

    if (!token) {
        res.status(401);
        next(new Error('Not authorized, no token provided'));
    }
};

// Role-Based Access Control (RBAC) middleware
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            res.status(403);
            return next(new Error(`User role '${req.user ? req.user.role : 'Unknown'}' is not authorized to access this route`));
        }
        next();
    };
};

module.exports = { protect, authorize };
