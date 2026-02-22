CREATE TABLE `users_items` (
    `id` bigint(32) NOT NULL AUTO_INCREMENT,
    `status` bigint(32) NOT NULL DEFAULT 0,
    `userid` varchar(36) NOT NULL,
    `itemid` text NOT NULL,
    `reward` bigint(32) NOT NULL,
    `time` bigint(32) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf16 COLLATE=utf16_general_ci;
