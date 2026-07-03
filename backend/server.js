require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const managerRoutes = require('./routes/managerRoutes');

const app = express();

// helmet common security headers set karta hai (XSS, clickjacking, etc. se basic protection)
app.use(helmet());

// Frontend se requests aane ke liye CORS allow karna padta hai
app.use(cors());

// Incoming JSON body ko parse karne ke liye
app.use(express.json());

// morgan har incoming request ko console pe log karta hai - method, path, status, response time
// 'dev' format development ke liye colored aur concise hota hai
app.use(morgan('dev'));

// Login route pe brute-force attack se bachne ke liye rate limiting.
// 15 minute mein max 10 login attempts allowed per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' }
});

const swaggerDocument = YAML.load(path.join(__dirname, '../docs/swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.use('/api/auth/login', loginLimiter);

// Routes - har module ka apna base path hai
app.use('/api/auth', authRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/manager', managerRoutes);

// Health check - deployment ke baad pehle isko test karte hain
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Koi bhi route match na ho to 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Sabse last mein global error handler - kisi bhi controller me error aaye to yahan aayega
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Something went wrong on the server'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
