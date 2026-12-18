-- SQL Server: giữ dữ liệu Lab 4, bổ sung thông tin khách và thao tác kho.
USE order_db;
GO
IF COL_LENGTH('dbo.orders', 'customer_name') IS NULL
    ALTER TABLE dbo.orders ADD customer_name nvarchar(200) NULL;
GO
IF COL_LENGTH('dbo.orders', 'customer_email') IS NULL
    ALTER TABLE dbo.orders ADD customer_email varchar(254) NULL;
GO
IF COL_LENGTH('dbo.orders', 'stock_action_id') IS NULL
    ALTER TABLE dbo.orders ADD stock_action_id varchar(36) NULL;
GO
IF COL_LENGTH('dbo.orders', 'stock_action_previous_status') IS NULL
    ALTER TABLE dbo.orders ADD stock_action_previous_status varchar(255) NULL;
GO
IF OBJECT_ID('dbo.notifications', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.notifications (
        id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
        event_key varchar(150) NOT NULL UNIQUE,
        type varchar(30) NOT NULL,
        customer_id bigint NULL,
        order_id bigint NULL,
        message nvarchar(1000) NOT NULL,
        created_at datetime2 NOT NULL,
        read_at datetime2 NULL
    );
END;
GO
