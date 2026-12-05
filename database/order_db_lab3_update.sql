-- Lab 03: extend website orders without deleting Lab 02 data.
USE order_db;
GO

IF COL_LENGTH('dbo.orders', 'recipient_name') IS NULL
    ALTER TABLE dbo.orders ADD recipient_name NVARCHAR(200) NULL;
IF COL_LENGTH('dbo.orders', 'recipient_phone') IS NULL
    ALTER TABLE dbo.orders ADD recipient_phone NVARCHAR(30) NULL;
IF COL_LENGTH('dbo.orders', 'shipping_address') IS NULL
    ALTER TABLE dbo.orders ADD shipping_address NVARCHAR(500) NULL;
IF COL_LENGTH('dbo.order_items', 'product_name') IS NULL
    ALTER TABLE dbo.order_items ADD product_name NVARCHAR(200) NULL;
GO

-- Existing orders keep NULL for recipient fields and product_name when unknown.
-- Do not fill historical product names from current Product Service data.
-- Hibernate ddl-auto=update can also add these nullable columns on startup.
