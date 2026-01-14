INSERT INTO permissions (id, name, module, created_at, updated_at)
VALUES
    (1, 'Dashboard', UPPER('Dashboard'), NOW(), NOW()),
    (2, 'User List', UPPER('User List'), NOW(), NOW()),
    (3, 'Transaction History', UPPER('Transaction History'), NOW(), NOW()),
    (4, 'NFT Transactions', UPPER('NFT Transactions'), NOW(), NOW()),
    (5, 'Reward Requests', UPPER('Reward Requests'), NOW(), NOW()),
    (6, 'Reward History', UPPER('Reward History'), NOW(), NOW()),
    (7, 'Reward Criteria', UPPER('Reward Criteria'), NOW(), NOW()),
    (8, 'Token Listing', UPPER('Token Listing'), NOW(), NOW()),
    (9, 'Push Notifications', UPPER('Push Notifications'), NOW(), NOW()),
    (10, 'Banner Notifications', UPPER('Banner Notifications'), NOW(), NOW()),
    (11, 'Blockchain Status', UPPER('Blockchain Status'), NOW(), NOW()),
    (12, 'Role Management', UPPER('Role Management'), NOW(), NOW()),
    (13, 'User Access', UPPER('User Access'), NOW(), NOW()),
    (14, 'Settings', UPPER('Settings'), NOW(), NOW())
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    updated_at = VALUES(updated_at);