const authorizeRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(req.user ? 403 : 401).json({
            message: req.user ? 'You do not have permission to perform this action' : 'Not authorized',
        });
    }
    return next();
};

module.exports = { authorizeRoles };
