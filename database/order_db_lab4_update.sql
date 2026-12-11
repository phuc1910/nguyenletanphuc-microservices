-- SQL Server: bổ sung cột nullable, giữ nguyên đơn và chi tiết của Lab 3.
USE order_db;
GO
IF COL_LENGTH('dbo.orders', 'stock_request_id') IS NULL
    ALTER TABLE dbo.orders ADD stock_request_id varchar(36) NULL;
GO
IF COL_LENGTH('dbo.orders', 'stock_reason') IS NULL
    ALTER TABLE dbo.orders ADD stock_reason nvarchar(500) NULL;
GO
-- Không đổi trạng thái hoặc tự phát message cho các đơn cũ.
