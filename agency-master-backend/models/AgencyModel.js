const sql = require('mssql');



class AgencyModel {
    static async getAllAgencies() {
        try {
            console.log('🔍 Executing SQL query...');
            
            const request = new sql.Request();
            const query = `
                SELECT 
                    HPAgency_SysID,
                    HPAgency_Code,
                    HPAgency_Name,
                    HPAgency_AcDe_Yn,
                    HPAgency_AcDe_SysID,
                    HPAgency_AcDe_Code,
                    HPAgency_AcDe_Name
                FROM TblHpAgency
                ORDER BY HPAgency_Code
            `;
            console.log('📋 Executing query:', query);
            const result = await request.query(query);
            console.log(`📊 Query result: ${result.recordset.length} records found`);
            return result.recordset;
        } catch (error) {
            console.error('❌ Database query error:', error);
            throw new Error(`Error getting agencies: ${error.message}`);
        }
    }

    static async getAgencyById(id) {
        try {
            const request = new sql.Request();
            request.input('id', sql.Decimal(29, 0), id);
            const query = `
                SELECT 
                    HPAgency_SysID,
                    HPAgency_Code,
                    HPAgency_Name,
                    HPAgency_AcDe_Yn,
                    HPAgency_AcDe_SysID,
                    HPAgency_AcDe_Code,
                    HPAgency_AcDe_Name
                FROM TblHpAgency 
                WHERE HPAgency_SysID = @id
            `;
            const result = await request.query(query);
            return result.recordset[0];
        } catch (error) {
            throw new Error(`Error getting agency by ID: ${error.message}`);
        }
    }

    static async createAgency(agencyData) {
        try {
            const request = new sql.Request();
            
            // Generate new SysID
            const maxIdResult = await request.query('SELECT ISNULL(MAX(HPAgency_SysID), 0) + 1 as NewId FROM TblHpAgency');
            const newId = maxIdResult.recordset[0].NewId;

            request.input('sysId', sql.Decimal(29, 0), newId);
            request.input('code', sql.VarChar(100), agencyData.HPAgency_Code);
            request.input('name', sql.VarChar(250), agencyData.HPAgency_Name);
            request.input('acDeYn', sql.VarChar(10), agencyData.HPAgency_AcDe_Yn || 'N');
            request.input('acDeSysId', sql.Decimal(29, 0), agencyData.HPAgency_AcDe_SysID || null);
            request.input('acDeCode', sql.VarChar(100), agencyData.HPAgency_AcDe_Code || null);
            request.input('acDeName', sql.VarChar(250), agencyData.HPAgency_AcDe_Name || null);

            const query = `
                INSERT INTO TblHpAgency (
                    HPAgency_SysID, HPAgency_Code, HPAgency_Name, 
                    HPAgency_AcDe_Yn, HPAgency_AcDe_SysID, 
                    HPAgency_AcDe_Code, HPAgency_AcDe_Name
                ) VALUES (
                    @sysId, @code, @name, @acDeYn, @acDeSysId, @acDeCode, @acDeName
                )
            `;
            
            await request.query(query);
            return await this.getAgencyById(newId);
        } catch (error) {
            throw new Error(`Error creating agency: ${error.message}`);
        }
    }

    static async updateAgency(id, agencyData) {
        try {
            const request = new sql.Request();
            request.input('id', sql.Decimal(29, 0), id);
            request.input('code', sql.VarChar(100), agencyData.HPAgency_Code);
            request.input('name', sql.VarChar(250), agencyData.HPAgency_Name);
            request.input('acDeYn', sql.VarChar(10), agencyData.HPAgency_AcDe_Yn);
            request.input('acDeSysId', sql.Decimal(29, 0), agencyData.HPAgency_AcDe_SysID);
            request.input('acDeCode', sql.VarChar(100), agencyData.HPAgency_AcDe_Code);
            request.input('acDeName', sql.VarChar(250), agencyData.HPAgency_AcDe_Name);

            const query = `
                UPDATE TblHpAgency SET
                    HPAgency_Code = @code,
                    HPAgency_Name = @name,
                    HPAgency_AcDe_Yn = @acDeYn,
                    HPAgency_AcDe_SysID = @acDeSysId,
                    HPAgency_AcDe_Code = @acDeCode,
                    HPAgency_AcDe_Name = @acDeName
                WHERE HPAgency_SysID = @id
            `;
            
            await request.query(query);
            return await this.getAgencyById(id);
        } catch (error) {
            throw new Error(`Error updating agency: ${error.message}`);
        }
    }

    static async deleteAgency(id) {
        try {
            const request = new sql.Request();
            request.input('id', sql.Decimal(29, 0), id);
            
            // First delete related company records
            await request.query('DELETE FROM TbldPAgencyCo WHERE DcpAgency_GridSysID = @id');
            
            // Then delete the agency
            const result = await request.query('DELETE FROM TblHpAgency WHERE HPAgency_SysID = @id');
            
            return result.rowsAffected[0] > 0;
        } catch (error) {
            throw new Error(`Error deleting agency: ${error.message}`);
        }
    }

    // Company-related methods
    static async getAgencyCompanies(agencyId) {
        try {
            const request = new sql.Request();
            request.input('agencyId', sql.Decimal(29, 0), agencyId);
            
            const query = `
                SELECT 
                    DcpAgency_GridSysID,
                    DcpAgency_SingleCo_SysID,
                    DcpAgency_SingleCo_Code,
                    DcpAgency_SingleCo_Name
                FROM TbldPAgencyCo 
                WHERE DcpAgency_GridSysID = @agencyId
                ORDER BY DcpAgency_SingleCo_Code
            `;
            
            const result = await request.query(query);
            return result.recordset;
        } catch (error) {
            throw new Error(`Error getting agency companies: ${error.message}`);
        }
    }

    static async addCompanyToAgency(agencyId, companyData) {
        try {
            const request = new sql.Request();
            request.input('agencyId', sql.Decimal(29, 0), agencyId);
            request.input('companySysId', sql.Decimal(29, 0), companyData.DcpAgency_SingleCo_SysID);
            request.input('companyCode', sql.VarChar(100), companyData.DcpAgency_SingleCo_Code);
            request.input('companyName', sql.VarChar(250), companyData.DcpAgency_SingleCo_Name);

            const query = `
                INSERT INTO TbldPAgencyCo (
                    DcpAgency_GridSysID,
                    DcpAgency_SingleCo_SysID,
                    DcpAgency_SingleCo_Code,
                    DcpAgency_SingleCo_Name
                ) VALUES (
                    @agencyId, @companySysId, @companyCode, @companyName
                )
            `;
            
            await request.query(query);
            return companyData;
        } catch (error) {
            throw new Error(`Error adding company to agency: ${error.message}`);
        }
    }

    static async removeCompanyFromAgency(agencyId, companySysId) {
        try {
            const request = new sql.Request();
            request.input('agencyId', sql.Decimal(29, 0), agencyId);
            request.input('companySysId', sql.Decimal(29, 0), companySysId);
            
            const result = await request.query(`
                DELETE FROM TbldPAgencyCo 
                WHERE DcpAgency_GridSysID = @agencyId 
                AND DcpAgency_SingleCo_SysID = @companySysId
            `);
            
            return result.rowsAffected[0] > 0;
        } catch (error) {
            throw new Error(`Error removing company from agency: ${error.message}`);
        }
    }
}

module.exports = AgencyModel;
