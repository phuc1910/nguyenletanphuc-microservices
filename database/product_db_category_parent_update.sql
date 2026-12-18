-- MySQL / Laragon: keep existing categories and product category IDs.
USE product_db;

SET @add_parent_column = (
    SELECT IF(COUNT(*) = 0,
        'ALTER TABLE categories ADD COLUMN parent_id BIGINT NULL',
        'SELECT 1')
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'categories' AND COLUMN_NAME = 'parent_id'
);
PREPARE category_update FROM @add_parent_column;
EXECUTE category_update;
DEALLOCATE PREPARE category_update;

SET @add_parent_fk = (
    SELECT IF(COUNT(*) = 0,
        'ALTER TABLE categories ADD CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE RESTRICT',
        'SELECT 1')
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'categories'
      AND COLUMN_NAME = 'parent_id' AND REFERENCED_TABLE_NAME = 'categories'
);
PREPARE category_update FROM @add_parent_fk;
EXECUTE category_update;
DEALLOCATE PREPARE category_update;

-- Existing rows remain root categories (parent_id IS NULL).
-- Choose a parent through the category create/edit form; do not renumber existing IDs.
