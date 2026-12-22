const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', employeeRoutes);

sequelize.sync({ alter: true })
    .then(() => {
        console.log('MySQL Database (employee_db) connected & synced.');
        app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    })
    .catch(err => console.error('Database connection failed:', err));
