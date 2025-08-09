const sql = require('mssql');

class CustomerJobSiteModel {
    
    // Get all Customer Job Sites
    static async getAllJobSites() {
        try {
            const request = new sql.Request();
            const query = `
                SELECT
                    HPCustSite_SysID,
                    HPCustSite_Code,
                    HPCustSite_Name,
                    HPCustSite_CreaDate,
                    HPCustSite_QRCode,
                    HPCustSite_BarCode,
                    HPCustSite_AcDe_Yn,
                    HPCustSite_AcDe_SysID,
                    HPCustSite_AcDe_Code,
                    HPCustSite_AcDe_Name
                FROM TblHPCusJobSite
                ORDER BY HPCustSite_Code
            `;
            const result = await request.query(query);
            return result.recordset;
        } catch (error) {
            throw new Error(`Error getting job sites: ${error.message}`);
        }
    }

    // Get Job Site by ID
    static async getJobSiteById(siteId) {
        try {
            const request = new sql.Request();
            request.input('siteId', sql.Int, siteId);
            
            const query = `
                SELECT
                    HPCustSite_SysID,
                    HPCustSite_Code,
                    HPCustSite_Name,
                    HPCustSite_CreaDate,
                    HPCustSite_QRCode,
                    HPCustSite_BarCode,
                    HPCustSite_AcDe_Yn,
                    HPCustSite_AcDe_SysID,
                    HPCustSite_AcDe_Code,
                    HPCustSite_AcDe_Name
                FROM TblHPCusJobSite
                WHERE HPCustSite_SysID = @siteId
            `;
            const result = await request.query(query);
            return result.recordset[0];
        } catch (error) {
            throw new Error(`Error getting job site by ID: ${error.message}`);
        }
    }

    // Get Job Site Companies by Job Site ID
    static async getJobSiteCompanies(siteId) {
        try {
            const request = new sql.Request();
            request.input('siteId', sql.Int, siteId);
            
            const query = `
                SELECT
                    DcpCustSite_GridSysID,
                    DcpCustSite_SingleCo_SysID,
                    DcpCustSite_SingleCo_Code,
                    DcpCustSite_SingleCo_Name
                FROM TbldPCustSiteCo
                WHERE DcpCustSite_GridSysID = @siteId
                ORDER BY DcpCustSite_SingleCo_Code
            `;
            const result = await request.query(query);
            return result.recordset;
        } catch (error) {
            throw new Error(`Error getting job site companies: ${error.message}`);
        }
    }

    // Create new Job Site
    static async createJobSite(jobSiteData) {
        const transaction = new sql.Transaction();
        
        try {
            await transaction.begin();

            // Insert main job site record
            const request = new sql.Request(transaction);
            request.input('code', sql.VarChar(100), jobSiteData.HPCustSite_Code);
            request.input('name', sql.VarChar(250), jobSiteData.HPCustSite_Name);
            request.input('creaDate', sql.DateTime, jobSiteData.HPCustSite_CreaDate || new Date());
            request.input('qrCode', sql.VarChar(500), jobSiteData.HPCustSite_QRCode || 'assets/images/qr-code/site-qr.png');
            request.input('barCode', sql.VarChar(500), jobSiteData.HPCustSite_BarCode || 'assets/images/qr-code/barcode.avif');
            request.input('acDeYn', sql.Char(1), jobSiteData.HPCustSite_AcDe_Yn || 'N');
            request.input('acDeSysID', sql.Int, jobSiteData.HPCustSite_AcDe_SysID);
            request.input('acDeCode', sql.VarChar(100), jobSiteData.HPCustSite_AcDe_Code);
            request.input('acDeName', sql.VarChar(250), jobSiteData.HPCustSite_AcDe_Name);

            const insertQuery = `
                INSERT INTO TblHPCusJobSite (
                    HPCustSite_Code,
                    HPCustSite_Name,
                    HPCustSite_CreaDate,
                    HPCustSite_QRCode,
                    HPCustSite_BarCode,
                    HPCustSite_AcDe_Yn,
                    HPCustSite_AcDe_SysID,
                    HPCustSite_AcDe_Code,
                    HPCustSite_AcDe_Name
                ) 
                OUTPUT INSERTED.HPCustSite_SysID
                VALUES (
                    @code, @name, @creaDate, @qrCode, @barCode,
                    @acDeYn, @acDeSysID, @acDeCode, @acDeName
                )
            `;

            const result = await request.query(insertQuery);
            const newSiteId = result.recordset[0].HPCustSite_SysID;

            // Insert applicable companies if provided
            if (jobSiteData.applicableCompanyDetails && jobSiteData.applicableCompanyDetails.length > 0) {
                for (const company of jobSiteData.applicableCompanyDetails) {
                    if (company.DcpCustSite_SingleCo_Code && company.DcpCustSite_SingleCo_Code.trim() !== '') {
                        const companyRequest = new sql.Request(transaction);
                        companyRequest.input('gridSysID', sql.Int, newSiteId);
                        companyRequest.input('singleCoSysID', sql.Int, company.DcpCustSite_SingleCo_SysID);
                        companyRequest.input('singleCoCode', sql.VarChar(100), company.DcpCustSite_SingleCo_Code);
                        companyRequest.input('singleCoName', sql.VarChar(250), company.DcpCustSite_SingleCo_Name);

                        const companyQuery = `
                            INSERT INTO TbldPCustSiteCo (
                                DcpCustSite_GridSysID,
                                DcpCustSite_SingleCo_SysID,
                                DcpCustSite_SingleCo_Code,
                                DcpCustSite_SingleCo_Name
                            ) VALUES (
                                @gridSysID, @singleCoSysID, @singleCoCode, @singleCoName
                            )
                        `;

                        await companyRequest.query(companyQuery);
                    }
                }
            }

            await transaction.commit();
            return { success: true, siteId: newSiteId, message: 'Customer Job Site created successfully' };

        } catch (error) {
            await transaction.rollback();
            throw new Error(`Error creating job site: ${error.message}`);
        }
    }

    // Update Job Site
    static async updateJobSite(siteId, jobSiteData) {
        const transaction = new sql.Transaction();
        
        try {
            await transaction.begin();

            // Update main job site record
            const request = new sql.Request(transaction);
            request.input('siteId', sql.Int, siteId);
            request.input('code', sql.VarChar(100), jobSiteData.HPCustSite_Code);
            request.input('name', sql.VarChar(250), jobSiteData.HPCustSite_Name);
            request.input('creaDate', sql.DateTime, jobSiteData.HPCustSite_CreaDate);
            request.input('qrCode', sql.VarChar(500), jobSiteData.HPCustSite_QRCode);
            request.input('barCode', sql.VarChar(500), jobSiteData.HPCustSite_BarCode);
            request.input('acDeYn', sql.Char(1), jobSiteData.HPCustSite_AcDe_Yn || 'N');
            request.input('acDeSysID', sql.Int, jobSiteData.HPCustSite_AcDe_SysID);
            request.input('acDeCode', sql.VarChar(100), jobSiteData.HPCustSite_AcDe_Code);
            request.input('acDeName', sql.VarChar(250), jobSiteData.HPCustSite_AcDe_Name);

            const updateQuery = `
                UPDATE TblHPCusJobSite SET
                    HPCustSite_Code = @code,
                    HPCustSite_Name = @name,
                    HPCustSite_CreaDate = @creaDate,
                    HPCustSite_QRCode = @qrCode,
                    HPCustSite_BarCode = @barCode,
                    HPCustSite_AcDe_Yn = @acDeYn,
                    HPCustSite_AcDe_SysID = @acDeSysID,
                    HPCustSite_AcDe_Code = @acDeCode,
                    HPCustSite_AcDe_Name = @acDeName
                WHERE HPCustSite_SysID = @siteId
            `;

            await request.query(updateQuery);

            // Delete existing companies
            const deleteCompaniesRequest = new sql.Request(transaction);
            deleteCompaniesRequest.input('gridSysID', sql.Int, siteId);
            await deleteCompaniesRequest.query('DELETE FROM TbldPCustSiteCo WHERE DcpCustSite_GridSysID = @gridSysID');

            // Insert updated companies
            if (jobSiteData.applicableCompanyDetails && jobSiteData.applicableCompanyDetails.length > 0) {
                for (const company of jobSiteData.applicableCompanyDetails) {
                    if (company.DcpCustSite_SingleCo_Code && company.DcpCustSite_SingleCo_Code.trim() !== '') {
                        const companyRequest = new sql.Request(transaction);
                        companyRequest.input('gridSysID', sql.Int, siteId);
                        companyRequest.input('singleCoSysID', sql.Int, company.DcpCustSite_SingleCo_SysID);
                        companyRequest.input('singleCoCode', sql.VarChar(100), company.DcpCustSite_SingleCo_Code);
                        companyRequest.input('singleCoName', sql.VarChar(250), company.DcpCustSite_SingleCo_Name);

                        const companyQuery = `
                            INSERT INTO TbldPCustSiteCo (
                                DcpCustSite_GridSysID,
                                DcpCustSite_SingleCo_SysID,
                                DcpCustSite_SingleCo_Code,
                                DcpCustSite_SingleCo_Name
                            ) VALUES (
                                @gridSysID, @singleCoSysID, @singleCoCode, @singleCoName
                            )
                        `;

                        await companyRequest.query(companyQuery);
                    }
                }
            }

            await transaction.commit();
            return { success: true, message: 'Customer Job Site updated successfully' };

        } catch (error) {
            await transaction.rollback();
            throw new Error(`Error updating job site: ${error.message}`);
        }
    }

    // Delete Job Site
    static async deleteJobSite(siteId) {
        const transaction = new sql.Transaction();
        
        try {
            await transaction.begin();

            // Delete associated companies first
            const deleteCompaniesRequest = new sql.Request(transaction);
            deleteCompaniesRequest.input('gridSysID', sql.Int, siteId);
            await deleteCompaniesRequest.query('DELETE FROM TbldPCustSiteCo WHERE DcpCustSite_GridSysID = @gridSysID');

            // Delete main job site record
            const deleteSiteRequest = new sql.Request(transaction);
            deleteSiteRequest.input('siteId', sql.Int, siteId);
            await deleteSiteRequest.query('DELETE FROM TblHPCusJobSite WHERE HPCustSite_SysID = @siteId');

            await transaction.commit();
            return { success: true, message: 'Customer Job Site deleted successfully' };

        } catch (error) {
            await transaction.rollback();
            throw new Error(`Error deleting job site: ${error.message}`);
        }
    }

    // Add Company to Job Site
    static async addCompanyToJobSite(siteId, companyData) {
        try {
            const request = new sql.Request();
            request.input('gridSysID', sql.Int, siteId);
            request.input('singleCoSysID', sql.Int, companyData.DcpCustSite_SingleCo_SysID);
            request.input('singleCoCode', sql.VarChar(100), companyData.DcpCustSite_SingleCo_Code);
            request.input('singleCoName', sql.VarChar(250), companyData.DcpCustSite_SingleCo_Name);

            const query = `
                INSERT INTO TbldPCustSiteCo (
                    DcpCustSite_GridSysID,
                    DcpCustSite_SingleCo_SysID,
                    DcpCustSite_SingleCo_Code,
                    DcpCustSite_SingleCo_Name
                ) VALUES (
                    @gridSysID, @singleCoSysID, @singleCoCode, @singleCoName
                )
            `;

            await request.query(query);
            return { success: true, message: 'Company added to job site successfully' };

        } catch (error) {
            throw new Error(`Error adding company to job site: ${error.message}`);
        }
    }

    // Remove Company from Job Site
    static async removeCompanyFromJobSite(siteId, companySysId) {
        try {
            const request = new sql.Request();
            request.input('gridSysID', sql.Int, siteId);
            request.input('singleCoSysID', sql.Int, companySysId);

            const query = `
                DELETE FROM TbldPCustSiteCo 
                WHERE DcpCustSite_GridSysID = @gridSysID 
                AND DcpCustSite_SingleCo_SysID = @singleCoSysID
            `;

            await request.query(query);
            return { success: true, message: 'Company removed from job site successfully' };

        } catch (error) {
            throw new Error(`Error removing company from job site: ${error.message}`);
        }
    }
}

module.exports = CustomerJobSiteModel;
