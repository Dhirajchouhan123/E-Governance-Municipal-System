const mongoose = require('mongoose');
const generateUniqueId = require('generate-unique-id');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  user_number: { type: String, unique: true },
  user_name: String,
  passcode: String,
  user_address: String,
  profile_image: String
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const registerUser = async (data) => {
  const id = generateUniqueId({ length: 5, useLetters: false });

  try {
    const hashedPassword = await bcrypt.hash(data.password, 12);

    await User.create({
      user_number: id,
      user_name: data.name,
      passcode: hashedPassword,
      user_address: data.address,
      profile_image: data.profileImage
    });

    return { register: true };
  } catch (err) {
    return { register: false, error: err.message };
  }
};

const auth = async (data) => {
  const user = await User.findOne({ user_name: data.username }).lean();

  if (user) {
    const passwordMatch = await bcrypt.compare(data.password, user.passcode);

    if (passwordMatch) {
      return {
        exists: 1,
        type: 'user',
        user: data.username,
        user_id: user.user_number,
        profile_image: user.profile_image
      };
    }
  }

  const Employee = require('./employeeModel').EmployeeModelForAuth;

  if (Employee) {
    const emp = await Employee.findOne({
      employee_name: data.username,
      passcode: data.password
    }).lean();

    if (emp) {
      return {
        exists: 1,
        type: emp.designation,
        user: data.username,
        user_id: emp.ssn,
        profile_image: emp.profile_image
      };
    }
  }

  return { exists: 0 };
};

module.exports = {
  registerUser,
  auth,
  User
};