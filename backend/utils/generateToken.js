const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    // Uses environment variable, falling back to static secret for initial local dev ease
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_for_local_dev', {
        expiresIn: '30d',
    });
};

module.exports = generateToken;
