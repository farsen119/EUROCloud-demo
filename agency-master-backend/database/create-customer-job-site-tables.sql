-- SQL Script to create Customer Job Site tables
-- Run this script in your ECdb database

-- Create TblHPCusJobSite table (Main Customer Job Site table)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TblHPCusJobSite]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[TblHPCusJobSite] (
        [HPCustSite_SysID] INT IDENTITY(1,1) NOT NULL,
        [HPCustSite_Code] NVARCHAR(100) NOT NULL,
        [HPCustSite_Name] NVARCHAR(250) NOT NULL,
        [HPCustSite_CreaDate] DATETIME NULL DEFAULT GETDATE(),
        [HPCustSite_QRCode] NVARCHAR(500) NULL DEFAULT 'assets/images/qr-code/site-qr.png',
        [HPCustSite_BarCode] NVARCHAR(500) NULL DEFAULT 'assets/images/qr-code/barcode.avif',
        [HPCustSite_AcDe_Yn] CHAR(1) NULL DEFAULT 'N',
        [HPCustSite_AcDe_SysID] INT NULL,
        [HPCustSite_AcDe_Code] NVARCHAR(100) NULL,
        [HPCustSite_AcDe_Name] NVARCHAR(250) NULL,
        [CreatedDate] DATETIME NULL DEFAULT GETDATE(),
        [ModifiedDate] DATETIME NULL DEFAULT GETDATE(),
        
        CONSTRAINT [PK_TblHPCusJobSite] PRIMARY KEY CLUSTERED ([HPCustSite_SysID] ASC),
        CONSTRAINT [UQ_TblHPCusJobSite_Code] UNIQUE ([HPCustSite_Code])
    );
    
    PRINT 'Table TblHPCusJobSite created successfully.';
END
ELSE
BEGIN
    PRINT 'Table TblHPCusJobSite already exists.';
END

-- Create TbldPCustSiteCo table (Customer Site Company Details table)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TbldPCustSiteCo]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[TbldPCustSiteCo] (
        [DcpCustSite_DetailSysID] INT IDENTITY(1,1) NOT NULL,
        [DcpCustSite_GridSysID] INT NOT NULL,
        [DcpCustSite_SingleCo_SysID] INT NULL,
        [DcpCustSite_SingleCo_Code] NVARCHAR(100) NOT NULL,
        [DcpCustSite_SingleCo_Name] NVARCHAR(250) NOT NULL,
        [CreatedDate] DATETIME NULL DEFAULT GETDATE(),
        [ModifiedDate] DATETIME NULL DEFAULT GETDATE(),
        
        CONSTRAINT [PK_TbldPCustSiteCo] PRIMARY KEY CLUSTERED ([DcpCustSite_DetailSysID] ASC),
        CONSTRAINT [FK_TbldPCustSiteCo_GridSysID] FOREIGN KEY ([DcpCustSite_GridSysID]) 
            REFERENCES [dbo].[TblHPCusJobSite] ([HPCustSite_SysID]) ON DELETE CASCADE,
        CONSTRAINT [UQ_TbldPCustSiteCo_GridSysID_SingleCoSysID] UNIQUE ([DcpCustSite_GridSysID], [DcpCustSite_SingleCo_SysID])
    );
    
    PRINT 'Table TbldPCustSiteCo created successfully.';
END
ELSE
BEGIN
    PRINT 'Table TbldPCustSiteCo already exists.';
END

-- Create indexes for better performance
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_TblHPCusJobSite_Code' AND object_id = OBJECT_ID('TblHPCusJobSite'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_TblHPCusJobSite_Code] ON [dbo].[TblHPCusJobSite] ([HPCustSite_Code] ASC);
    PRINT 'Index IX_TblHPCusJobSite_Code created successfully.';
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_TblHPCusJobSite_Name' AND object_id = OBJECT_ID('TblHPCusJobSite'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_TblHPCusJobSite_Name] ON [dbo].[TblHPCusJobSite] ([HPCustSite_Name] ASC);
    PRINT 'Index IX_TblHPCusJobSite_Name created successfully.';
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_TbldPCustSiteCo_GridSysID' AND object_id = OBJECT_ID('TbldPCustSiteCo'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_TbldPCustSiteCo_GridSysID] ON [dbo].[TbldPCustSiteCo] ([DcpCustSite_GridSysID] ASC);
    PRINT 'Index IX_TbldPCustSiteCo_GridSysID created successfully.';
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_TbldPCustSiteCo_SingleCoCode' AND object_id = OBJECT_ID('TbldPCustSiteCo'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_TbldPCustSiteCo_SingleCoCode] ON [dbo].[TbldPCustSiteCo] ([DcpCustSite_SingleCo_Code] ASC);
    PRINT 'Index IX_TbldPCustSiteCo_SingleCoCode created successfully.';
END

-- Insert some sample data (optional)
INSERT INTO [dbo].[TblHPCusJobSite] (
    [HPCustSite_Code], 
    [HPCustSite_Name], 
    [HPCustSite_CreaDate],
    [HPCustSite_AcDe_Yn],
    [HPCustSite_AcDe_Code],
    [HPCustSite_AcDe_Name]
)
SELECT 'SITE001', 'Main Construction Site', GETDATE(), 'N', 'ACT001', 'Active Status'
WHERE NOT EXISTS (SELECT 1 FROM [dbo].[TblHPCusJobSite] WHERE [HPCustSite_Code] = 'SITE001');

INSERT INTO [dbo].[TblHPCusJobSite] (
    [HPCustSite_Code], 
    [HPCustSite_Name], 
    [HPCustSite_CreaDate],
    [HPCustSite_AcDe_Yn],
    [HPCustSite_AcDe_Code],
    [HPCustSite_AcDe_Name]
)
SELECT 'SITE002', 'Secondary Development Site', GETDATE(), 'N', 'ACT001', 'Active Status'
WHERE NOT EXISTS (SELECT 1 FROM [dbo].[TblHPCusJobSite] WHERE [HPCustSite_Code] = 'SITE002');

-- Insert sample company associations
DECLARE @Site1ID INT = (SELECT HPCustSite_SysID FROM [dbo].[TblHPCusJobSite] WHERE HPCustSite_Code = 'SITE001');
DECLARE @Site2ID INT = (SELECT HPCustSite_SysID FROM [dbo].[TblHPCusJobSite] WHERE HPCustSite_Code = 'SITE002');

IF @Site1ID IS NOT NULL
BEGIN
    INSERT INTO [dbo].[TbldPCustSiteCo] (
        [DcpCustSite_GridSysID],
        [DcpCustSite_SingleCo_SysID],
        [DcpCustSite_SingleCo_Code],
        [DcpCustSite_SingleCo_Name]
    )
    SELECT @Site1ID, 1001, '8001', 'Paradise Global Labour Supply'
    WHERE NOT EXISTS (
        SELECT 1 FROM [dbo].[TbldPCustSiteCo] 
        WHERE [DcpCustSite_GridSysID] = @Site1ID 
        AND [DcpCustSite_SingleCo_Code] = '8001'
    );

    INSERT INTO [dbo].[TbldPCustSiteCo] (
        [DcpCustSite_GridSysID],
        [DcpCustSite_SingleCo_SysID],
        [DcpCustSite_SingleCo_Code],
        [DcpCustSite_SingleCo_Name]
    )
    SELECT @Site1ID, 1002, '8002', 'EuroCloud Mena Labour Supply'
    WHERE NOT EXISTS (
        SELECT 1 FROM [dbo].[TbldPCustSiteCo] 
        WHERE [DcpCustSite_GridSysID] = @Site1ID 
        AND [DcpCustSite_SingleCo_Code] = '8002'
    );
END

IF @Site2ID IS NOT NULL
BEGIN
    INSERT INTO [dbo].[TbldPCustSiteCo] (
        [DcpCustSite_GridSysID],
        [DcpCustSite_SingleCo_SysID],
        [DcpCustSite_SingleCo_Code],
        [DcpCustSite_SingleCo_Name]
    )
    SELECT @Site2ID, 1003, '8003', 'Budapest Staffing Solutions'
    WHERE NOT EXISTS (
        SELECT 1 FROM [dbo].[TbldPCustSiteCo] 
        WHERE [DcpCustSite_GridSysID] = @Site2ID 
        AND [DcpCustSite_SingleCo_Code] = '8003'
    );
END

PRINT 'Customer Job Site tables created successfully with sample data!';
PRINT '';
PRINT 'Summary:';
PRINT '- TblHPCusJobSite: Main customer job site table';
PRINT '- TbldPCustSiteCo: Applicable company details table';
PRINT '- Sample data: 2 job sites with associated companies';
PRINT '';
PRINT 'You can now use the Customer Job Site functionality in your application!';
