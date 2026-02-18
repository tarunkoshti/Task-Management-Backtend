const jwt = require('jsonwebtoken');

const authHandler = (req, res, next) => {
    const token = req.cookies?.token || req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Authorization Failed' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Invalid Token' });
    }
};

const rbacHandler = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'You are not allowed to access this resource.' });
    }
};

module.exports = { authHandler, rbacHandler };
