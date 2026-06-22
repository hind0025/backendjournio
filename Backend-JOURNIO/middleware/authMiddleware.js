const jwt = require('jsonwebtoken');
const loggedOutTokens = new Set();

module.exports = (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.redirect('/login-page.html'); // Redirect to login page
        }

        const token = authHeader.split(' ')[1];

        if (loggedOutTokens.has(token)) {
            return res.redirect('/login-page.html');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Attach user data to request
        next();
    } catch (err) {
        return res.redirect('/login-page.html'); // Redirect to login on error
    }
};
//module.exports = { loggedOutTokens };
//checking
