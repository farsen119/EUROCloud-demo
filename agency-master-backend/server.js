const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sql = require('mssql');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database configuration - aligned to actual working SQL Server instance and database
const dbConfig = {
    user: 'admin_123',
    password: 'admin123',
    // Using named instance that we verified works
    server: 'LAPTOP-OBAENG5T\\SQLEXPRESS',
    database: 'ERClouddb',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    connectionTimeout: 30000,
    requestTimeout: 30000,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Alternative configurations to try (kept minimal but consistent)
const dbConfigAlternatives = [
    {
        user: 'admin_123',
        password: 'admin123',
        server: 'localhost',
        database: 'ERClouddb',
        options: {
            encrypt: false,
            trustServerCertificate: true,
            enableArithAbort: true
        },
        connectionTimeout: 30000,
        requestTimeout: 30000
    }
];

// Database connection pool
let poolConnection;

// Initialize database connection with fallback methods
async function initDatabase() {
    // Try primary TCP/IP configuration first (localhost:1433)
    try {
        poolConnection = await sql.connect(dbConfig);
        console.log('✅ Connected to SQL Server database!');
        console.log(`📊 Database: ${dbConfig.database} on ${dbConfig.server}`);
        return;
    } catch (error) {
        console.log(`❌ Primary connection failed: ${error.message}`);
    }

    // Try alternative configurations
    for (let i = 0; i < dbConfigAlternatives.length; i++) {
        try {
            poolConnection = await sql.connect(dbConfigAlternatives[i]);
            console.log(`✅ Connected using alternative method ${i + 1}!`);
            console.log(`📊 Database: ${dbConfigAlternatives[i].database} on ${dbConfigAlternatives[i].server}`);
            return;
        } catch (error) {
            console.log(`❌ Alternative method ${i + 1} failed: ${error.message}`);
        }
    }

    // If all methods fail, throw error to be caught by startServer
    throw new Error('All database connection methods failed');
}

// Routes
const agencyRoutes = require('./routes/agencyRoutes');
const customerJobSiteRoutes = require('./routes/customerJobSiteRoutes');

app.use('/api/agency', agencyRoutes);
app.use('/api/customer-job-site', customerJobSiteRoutes);

// Root API route
app.get('/api', (req, res) => {
    res.json({ 
        message: 'EuroCloud ERP API',
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            agencies: '/api/agency',
            agency_by_id: '/api/agency/:id',
            agency_companies: '/api/agency/:id/companies'
        }
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'EuroCloud ERP Backend is running',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({ 
        error: 'Internal Server Error',
        message: error.message 
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
async function startServer() {
    try {
        await initDatabase();
    } catch (error) {
        console.log('⚠️ Starting server without database connection for testing...');
    }
    
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
        console.log(`📋 Note: Database connection may not be available`);
    });
}

startServer();

// Export for testing
module.exports = { app, poolConnection: () => poolConnection };
