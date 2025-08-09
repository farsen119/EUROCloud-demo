const express = require('express');
const router = express.Router();
const AgencyModel = require('../models/AgencyModel');

// Get all agencies
router.get('/', async (req, res) => {
    try {
        console.log('📊 Fetching all agencies from database...');
        const agencies = await AgencyModel.getAllAgencies();
        console.log(`✅ Retrieved ${agencies.length} agencies`);
        res.json({
            success: true,
            data: agencies,
            count: agencies.length
        });
    } catch (error) {
        console.error('❌ Error fetching agencies:', error.message);
        console.error('Full error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get agency by ID
router.get('/:id', async (req, res) => {
    try {
        const agency = await AgencyModel.getAgencyById(req.params.id);
        if (!agency) {
            return res.status(404).json({
                success: false,
                error: 'Agency not found'
            });
        }
        res.json({
            success: true,
            data: agency
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Create new agency
router.post('/', async (req, res) => {
    try {
        const newAgency = await AgencyModel.createAgency(req.body);
        res.status(201).json({
            success: true,
            data: newAgency,
            message: 'Agency created successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Update agency
router.put('/:id', async (req, res) => {
    try {
        const updatedAgency = await AgencyModel.updateAgency(req.params.id, req.body);
        if (!updatedAgency) {
            return res.status(404).json({
                success: false,
                error: 'Agency not found'
            });
        }
        res.json({
            success: true,
            data: updatedAgency,
            message: 'Agency updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Delete agency
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await AgencyModel.deleteAgency(req.params.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                error: 'Agency not found'
            });
        }
        res.json({
            success: true,
            message: 'Agency deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get companies for an agency
router.get('/:id/companies', async (req, res) => {
    try {
        const companies = await AgencyModel.getAgencyCompanies(req.params.id);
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

// Add company to agency
router.post('/:id/companies', async (req, res) => {
    try {
        const company = await AgencyModel.addCompanyToAgency(req.params.id, req.body);
        res.status(201).json({
            success: true,
            data: company,
            message: 'Company added to agency successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Remove company from agency
router.delete('/:id/companies/:companyId', async (req, res) => {
    try {
        const removed = await AgencyModel.removeCompanyFromAgency(
            req.params.id, 
            req.params.companyId
        );
        if (!removed) {
            return res.status(404).json({
                success: false,
                error: 'Company not found in agency'
            });
        }
        res.json({
            success: true,
            message: 'Company removed from agency successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
