const userModel = require('../model/userModel');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    try {
        const response = await userModel.registerUser(req.body);
        res.json(response);
    } catch (error) {
        res.status(500).json({
            register: false,
            error: error.message
        });
    }
};

const auth = async (req, res) => {
    try {
        const response = await userModel.auth(req.body);

        if (response.exists === 1) {
            const token = jwt.sign(
                {
                    user_id: response.user_id,
                    user: response.user,
                    type: response.type
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '7d'
                }
            );

            res.cookie('token', token, {
                httpOnly: true,
                secure: true,
                sameSite: 'none',
                maxAge: 7 * 24 * 60 * 60 * 1000
            });
        }

        res.json(response);

    } catch (error) {
        console.error("AUTH ERROR:", error);

        res.status(500).json({
            exists: 0,
            error: error.message
        });
    }
};

const session = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.json({
                authenticated: false
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        res.json({
            authenticated: true,
            exists: true,
            user_id: decoded.user_id,
            user: decoded.user,
            type: decoded.type
        });

    } catch (error) {
        console.error("SESSION ERROR:", error.message);

        res.json({
            authenticated: false
        });
    }
};

module.exports = {
    registerUser,
    auth,
    session
};