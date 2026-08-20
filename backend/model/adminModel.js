const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema(
  {
    adminId: {
      type: String,
      required: true,
      unique: true
    },

    admin_name: {
      type: String,
      required: true
    },

    passcode: {
      type: String,
      required: true
    },

    profile_image: {
      type: String,
      default: "logo.png"
    },

    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

const Admin = mongoose.model("Admin", AdminSchema);

module.exports = Admin;