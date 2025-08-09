const express = require('express');
const router = express.Router();
const CustomerJobSiteModel = require('../models/CustomerJobSiteModel');

// Get all job sites
router.get('/', async (req, res) => {
    try {
        const jobSites = await CustomerJobSiteModel.getAllJobSites();
        res.json({
            success: true,
            data: jobSites,
            count: jobSites.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get job site by ID
router.get('/:id', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        if (isNaN(siteId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID'
            });
        }

        const jobSite = await CustomerJobSiteModel.getJobSiteById(siteId);
        if (!jobSite) {
            return res.status(404).json({
                success: false,
                error: 'Job site not found'
            });
        }

        // Get associated companies
        const companies = await CustomerJobSiteModel.getJobSiteCompanies(siteId);
        jobSite.applicableCompanyDetails = companies;

        res.json({
            success: true,
            data: jobSite
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get companies for a specific job site
router.get('/:id/companies', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        if (isNaN(siteId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID'
            });
        }

        const companies = await CustomerJobSiteModel.getJobSiteCompanies(siteId);
        res.json({
            success: true,
            data: companies,
            count: companies.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Create new job site
router.post('/', async (req, res) => {
    try {
        const jobSiteData = req.body;

        // Validate required fields
        if (!jobSiteData.HPCustSite_Code || !jobSiteData.HPCustSite_Name) {
            return res.status(400).json({
                success: false,
                error: 'Customer Site Code and Name are required'
            });
        }

        const result = await CustomerJobSiteModel.createJobSite(jobSiteData);
        res.status(201).json(result);
    } catch (error) {
        // Check for duplicate key errors
        if (error.message.includes('duplicate key') || error.message.includes('UNIQUE KEY')) {
            res.status(409).json({
                success: false,
                error: 'A job site with this code already exists'
            });
        } else {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

// Update job site
router.put('/:id', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        if (isNaN(siteId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID'
            });
        }

        const jobSiteData = req.body;

        // Validate required fields
        if (!jobSiteData.HPCustSite_Code || !jobSiteData.HPCustSite_Name) {
            return res.status(400).json({
                success: false,
                error: 'Customer Site Code and Name are required'
            });
        }

        const result = await CustomerJobSiteModel.updateJobSite(siteId, jobSiteData);
        res.json(result);
    } catch (error) {
        // Check for duplicate key errors
        if (error.message.includes('duplicate key') || error.message.includes('UNIQUE KEY')) {
            res.status(409).json({
                success: false,
                error: 'A job site with this code already exists'
            });
        } else {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

// Delete job site
router.delete('/:id', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        if (isNaN(siteId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID'
            });
        }

        const result = await CustomerJobSiteModel.deleteJobSite(siteId);
        res.json(result);
    } catch (error) {
        // Check for foreign key constraint errors
        if (error.message.includes('FOREIGN KEY') || error.message.includes('constraint')) {
            res.status(409).json({
                success: false,
                error: 'Cannot delete job site because it is referenced by other records'
            });
        } else {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

// Add company to job site
router.post('/:id/companies', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        if (isNaN(siteId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID'
            });
        }

        const companyData = req.body;

        // Validate required fields
        if (!companyData.DcpCustSite_SingleCo_Code || !companyData.DcpCustSite_SingleCo_Name) {
            return res.status(400).json({
                success: false,
                error: 'Company Code and Name are required'
            });
        }

        const result = await CustomerJobSiteModel.addCompanyToJobSite(siteId, companyData);
        res.status(201).json(result);
    } catch (error) {
        // Check for duplicate key errors
        if (error.message.includes('duplicate key') || error.message.includes('UNIQUE KEY')) {
            res.status(409).json({
                success: false,
                error: 'This company is already associated with this job site'
            });
        } else {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

// Remove company from job site
router.delete('/:id/companies/:companyId', async (req, res) => {
    try {
        const siteId = parseInt(req.params.id);
        const companySysId = parseInt(req.params.companyId);
        
        if (isNaN(siteId) || isNaN(companySysId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid job site ID or company ID'
            });
        }

        const result = await CustomerJobSiteModel.removeCompanyFromJobSite(siteId, companySysId);
        res.json(result);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
