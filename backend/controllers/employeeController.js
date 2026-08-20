const empModel = require('../model/employeeModel');
const Employee = require('../model/employeeModel').EmployeeModelForAuth;
const jwt = require('jsonwebtoken');

const registerEmployee = (req, res) => {
    empModel.registerEmployee(req.body)
        .then(response => res.json(response))
        .catch(err => res.status(500).json(err));
};

const getEmpByDept = async (req, res) => {
    try {
        const employees = await Employee.find(
            {
                designation: "employee"
            },
            {
                ssn: 1,
                employee_name: 1,
                department: 1,
                contact_num: 1,
                _id: 0
            }
        ).lean();

        return res.status(200).json(employees);
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
};

const getAllEmp = (req, res) => {
    empModel.getAllEmp()
        .then(response => res.json(response))
        .catch(err => res.status(500).json(err));
};

const loginEmployee = async (req, res) => {
    try {
        const { ssn, password } = req.body;

        if (!ssn || !password) {
            return res.status(200).json({
                success: false,
                msg: "Missing credentials"
            });
        }

        const employee = await Employee.findOne({ ssn }).lean();

        if (!employee) {
            return res.status(200).json({
                success: false,
                msg: "Employee not found"
            });
        }

        if (employee.passcode !== password) {
            return res.status(200).json({
                success: false,
                msg: "Incorrect password"
            });
        }

        const token = jwt.sign(
            {
                user_id: employee.ssn,
                user: employee.employee_name,
                type: employee.designation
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

        return res.status(200).json({
            success: true,
            msg: "Login Successful",
            employee
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            msg: err.message
        });
    }
};

module.exports = {
    registerEmployee,
    getEmpByDept,
    getAllEmp,
    loginEmployee
};