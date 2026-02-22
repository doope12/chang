CREATE TABLE `casebattle_items` (
    `id` bigint(32) NOT NULL AUTO_INCREMENT,
    `gameid` bigint(32) NOT NULL,
    `items` text NOT NULL,
    `time` bigint(32) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf16 COLLATE=utf16_general_ci;