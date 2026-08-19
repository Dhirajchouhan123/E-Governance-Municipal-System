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
                secure: false,
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000
            });
        }

        res.json(response);
    } catch (error) {
        res.status(500).json({
            exists: 0,
            error: error.message
        });
    }
};

module.exports = {
    registerUser,
    auth
};