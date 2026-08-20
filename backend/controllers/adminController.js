const Admin = require('../model/adminModel');
const generateUniqueId = require('generate-unique-id');
const jwt = require('jsonwebtoken');

const registerAdmin = async (req, res) => {
  try {
    const data = req.body;

    const id = generateUniqueId({
      length: 6,
      useLetters: false
    });

    const adminDoc = new Admin({
      adminId: `ADM${id}`,
      admin_name: data.name || data.admin_name,
      passcode: data.password || data.passcode || data.pass,
      profile_image: data.profileImage || data.profile_image || "logo.png"
    });

    await adminDoc.save();

    return res.json({
      register: true,
      adminId: adminDoc.adminId
    });

  } catch (err) {
    console.error("admin register error:", err);

    if (err.code === 11000) {
      return res.json({
        register: false,
        error: "duplicate"
      });
    }

    return res.status(500).json({
      register: false,
      error: err.message
    });
  }
};

const auth = async (req, res) => {
  try {
    const data = req.body;

    const username =
      data.username ||
      data.admin_id ||
      data.admin_name;

    const password =
      data.password ||
      data.passcode;

    if (!username || !password) {
      return res.json({
        exists: 0
      });
    }

    const admin = await Admin.findOne({
      $or: [
        { admin_name: username },
        { adminId: username }
      ]
    }).lean();

    if (!admin) {
      return res.json({
        exists: 0
      });
    }

    if (admin.passcode !== password) {
      return res.json({
        exists: 0
      });
    }

    const token = jwt.sign(
      {
        user_id: admin.adminId,
        user: admin.admin_name,
        type: "admin"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      exists: 1,
      type: "admin",
      user: admin.admin_name,
      user_id: admin.adminId,
      profile_image: admin.profile_image || null
    });

  } catch (err) {
    console.error("admin auth error:", err);

    return res.status(500).json({
      exists: 0,
      error: err.message
    });
  }
};

module.exports = {
  registerAdmin,
  auth
};