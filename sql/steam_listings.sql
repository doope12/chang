CREATE TABLE `steam_listings` (
    `id` bigint(32) NOT NULL AUTO_INCREMENT,
    `canceled` bigint(32) NOT NULL DEFAULT 0,
    `confirmed` bigint(32) NOT NULL DEFAULT 0,
    `type` varchar(256) NOT NULL,
    `refill` bigint(32) NOT NULL DEFAULT 0,
    `userid` varchar(36) NOT NULL,
    `steamid` varchar(17) NOT NULL,
    `tradelink` text NOT NULL,
    `items` text NOT NULL,
    `amount` decimal(32,2) NOT NULL,
    `game` varchar(256) NOT NULL,
    `botsteamid` varchar(17) NOT NULL,
    `time` bigint(32) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf16 COLLATE=utf16_general_ci;