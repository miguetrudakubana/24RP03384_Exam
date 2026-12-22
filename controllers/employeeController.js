const { Op } = require('sequelize');
const Employee = require('../models/Employee');

exports.renderEmployeePage = async (req, res) => {
    try {
        const employees = await Employee.findAll({
            order: [['id', 'DESC']]
        });
        res.render('index', { employees });
    } catch (error) {
        res.status(500).send('Error loading page: ' + error.message);
    }
};

exports.createEmployee = async (req, res) => {
    try {
        const employee = await Employee.create(req.body);
        res.status(201).json({ message: 'Employee registered successfully', employee });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'Employee Code or Email already exists.' });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.getEmployees = async (req, res) => {
    try {
        const search = req.query.search || '';
        const whereClause = search
            ? {
                [Op.or]: [
                    { employeeCode: { [Op.like]: `%${search}%` } },
                    { firstname: { [Op.like]: `%${search}%` } },
                    { lastname: { [Op.like]: `%${search}%` } },
                    { department: { [Op.like]: `%${search}%` } },
                    { position: { [Op.like]: `%${search}%` } }
                ]
            }
            : {};

        const employees = await Employee.findAll({
            where: whereClause,
            order: [['id', 'DESC']]
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.json(employee);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        await employee.update(req.body);
        res.json({ message: 'Employee updated successfully', employee });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'Employee Code or Email already exists.' });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        await employee.destroy();
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
