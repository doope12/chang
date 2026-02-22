var { pool } = require('@/lib/database.js');
var { emitSocketToUser, emitSocketToRoom } = require('@/lib/socket.js');
var chatService = (({ commands, ranks, writeSystemMessage }) => ({ commands, ranks, writeSystemMessage }))(require('@/lib/chat.js'));

var itemsService = (({ items, updating, addItem }) => ({ items, updating, addItem }))(require('@/services/itemsService.js'));
var historyService = (({ registerHistory }) => ({ registerHistory }))(require('@/services/historyService.js'));

var { roundedToFixed, getFormatAmount } = require('@/utils/formatAmount.js');
var { makeDate, getTimeString, time } = require('@/utils/formatDate.js');
var { haveRankPermission, calculateLevel, getColorByQuality, getAmountCommission, getXpByAmount, getAffiliateCommission } = require('@/utils/utils.js');

var config = require('@/config/config.js');

function updateBalance(userid, type, balance) {
	emitSocketToRoom(userid, 'user', 'balance', {
        balance: {
            type: type,
            balance: getFormatAmount(balance)
        }
    });
}

function updateLevel(userid, xp) {
	emitSocketToRoom(userid, 'user', 'level', {
        level: calculateLevel(xp)
    });
}

function getBalance(userid, callback){
	pool.query('SELECT `balance` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err1, row1) {
		if(err1) return callback(new Error('An error occurred while getting balance (1)'));

		if(row1.length <= 0) return callback(new Error('An error occurred while getting balance (2)'));

		var balance = getFormatAmount(row1[0].balance);

		callback(null, balance);
	});
}

function registerOriginalBet(userid, amountremove, itemsid, game, callback){
	var games_allowed = Object.keys(config.settings.games.games.original);
	if(!games_allowed.includes(game)) return callback(new Error('An error occurred while registering original bet (1)'));

    editBalance(userid, -amountremove, game + '_bet', function(err1, newbalance){
        if(err1) return callback(err1);

        var status = -1;
        if(game == 'upgrader') status = -2;

        removeItems(userid, itemsid, status, game + '_bet', function(err2){
            if(err2) return callback(err2);

            return callback(null, newbalance);
        });
    });
}

function finishOriginalBet(userid, amount, winning, amountadd, itemsid, game, history, callback){
	var games_singleplayer = Object.keys(config.settings.games.games.original).filter(a => config.games.games[a] && config.games.games[a].multiplayer == false);

	var games_allowed = Object.keys(config.settings.games.games.original);
	if(!games_allowed.includes(game)) return callback(new Error('An error occurred while finishing original bet (1)'));

	editBalance(userid, amountadd, game + '_win', function(err1, newbalance){
		if(err1) return callback(err1);

		addItems(userid, itemsid, game + '_win', function(err2, items){
			if(err2) return callback(err2);

			pool.query('UPDATE `users` SET `rollover` = GREATEST(`rollover` - ' + amount + ', 0) WHERE `userid` = ' + pool.escape(userid), function(err3){
				if(err3) return callback(new Error('An error occurred while finishing original bet (2)'));

				pool.query('UPDATE `users` SET `xp` = `xp` + ' + getXpByAmount(amount) + ' WHERE `userid` = ' + pool.escape(userid), function(err4){
					if(err4) return callback(new Error('An error occurred while finishing original bet (3)'));

					registerAffiliates(userid, amount, 'bet', function(err5){
						if(err5) return callback(err5);

                        pool.query('SELECT `xp` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err6, row6){
                            if(err6) return callback(new Error('An error occurred while finishing original bet (4)'));

                            if(row6.length <= 0) return callback(new Error('An error occurred while finishing original bet (5)'));

                            if(!history.active) return callback(null, row6[0].xp, newbalance, items);

                            historyService.registerHistory(userid, game, history.gameid, amount, winning, winning > 0 ? winning / amount : 0, history.visible || games_singleplayer.includes(game), history.countdown, function(err7){
                                if(err7) return callback(err7);

                                callback(null, row6[0].xp, newbalance, items);
						    });
						});
					});
				});
			});
		});
	});
}

function refundOriginalBet(userid, amount, game, callback){
	editBalance(userid, amount, game + '_refund', function(err1, newbalance){
		if(err1) return callback(err1);

		callback(null, newbalance);
	});
}

function editBalance(userid, amount, service, callback){
	if(amount == 0) {
        pool.query('SELECT `balance` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err1, row1) {
            if(err1) return callback(new Error('An error occurred while editing balance (1)'));

            if(row1.length <= 0) return callback(new Error('An error occurred while editing balance (2)'));

            var newbalance = getFormatAmount(row1[0].balance);

            callback(null, newbalance);
        });
    } else {
        pool.query('UPDATE `users` SET `balance` = `balance` + ' + amount + ' WHERE `userid` = ' + pool.escape(userid), function(err1, row1) {
            if(err1) return callback(new Error('An error occurred while editing balance (3)'));

            pool.query('INSERT INTO `users_transactions` SET `userid` = ' + pool.escape(userid) + ', `service` = ' + pool.escape(service) + ', `amount` = ' + amount + ', `time` = ' + pool.escape(time()), function(err2, row2){
                if(err2) return callback(new Error('An error occurred while editing balance (4)'));

                pool.query('SELECT `balance` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err3, row3) {
                    if(err3) return callback(new Error('An error occurred while editing balance (5)'));

                    if(row3.length <= 0) return callback(new Error('An error occurred while editing balance (6)'));

                    var newbalance = getFormatAmount(row3[0].balance);

                    callback(null, newbalance);
                });
            });
        });
    }
}

function addItems(userid, itemsid, service, callback){
	addItem(userid, 0, itemsid, service, [], function(err1, items){
		if(err1) return callback(err1);

		callback(null, items);
	});
}

/* ----- INTERNAL USAGE ----- */
function addItem(userid, index, itemsid, service, items, callback){
	if(index >= itemsid.length) return callback(null, items);

    var reward = false;
    if(service == 'dailycase_win') reward = true;

	itemsService.addItem(userid, itemsid[index], reward, function(err1, data){
		if(err1) return callback(err1);

		var amount = getFormatAmount(data.price);

		pool.query('INSERT INTO `users_items_transactions` SET `userid` = ' + pool.escape(userid) + ', `service` = ' + pool.escape(service) + ', `amount` = ' + amount + ', `itemid` = ' + pool.escape(data.id) + ', `time` = ' + pool.escape(time()), function(err2){
			if(err2) return callback(new Error('An error occurred while adding item (1)'));

			items.push(data);

			addItem(userid, index + 1, itemsid, service, items, callback);
		});
	});
}

/* ----- INTERNAL USAGE ----- */
function removeItems(userid, itemsid, status, service, callback){
    removeItem(userid, 0, itemsid, status, service, function(err1){
		if(err1) return callback(err1);

		callback(null);
	});
}

/* ----- INTERNAL USAGE ----- */
function removeItem(userid, index, itemsid, status, service, callback){
	if(index >= itemsid.length) return callback(null);

	pool.query('SELECT `itemid` FROM `users_items` WHERE `id` = ' + pool.escape(itemsid[index]) + ' AND `status` = 0 AND `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1) return callback(new Error('An error occurred while removing item (1)'));

		if(row1.length <= 0) return callback(new Error('An error occurred while removing item (2)'));

		if(itemsService.items[row1[0].itemid] === undefined) return callback(new Error('An error occurred while removing item (3)'));

		pool.query('UPDATE `users_items` SET `status` = ' + pool.escape(status) + ' WHERE `id` = ' + pool.escape(itemsid[index]) + ' AND `status` = 0 AND `userid` = ' + pool.escape(userid), function(err2, row2){
			if(err2) return callback(new Error('An error occurred while removing item (4)'));

			if(row2.affectedRows <= 0) return callback(new Error('An error occurred while removing item (5)'));

			var amount = getFormatAmount(itemsService.items[row1[0].itemid].price);

			pool.query('INSERT INTO `users_items_transactions` SET `userid` = ' + pool.escape(userid) + ', `service` = ' + pool.escape(service) + ', `amount` = ' + -amount + ', `itemid` = ' + pool.escape(itemsid[index]) + ', `time` = ' + pool.escape(time()), function(err3){
				if(err3) return callback(new Error('An error occurred while removing item (6)'));

				removeItem(userid, index + 1, itemsid, status, service, callback);
			});
		});
	});
}

function registerAffiliates(userid, amount, type, callback){
	var types_allowed = ['bet', 'deposit'];
	if(!types_allowed.includes(type)) return callback(new Error('An error occurred while registering affiliates (1)'));

	pool.query('SELECT COALESCE(SUM(referral_deposited.amount), 0) AS `amount`, referral_uses.referral FROM `referral_uses` LEFT JOIN `referral_deposited` ON referral_uses.referral = referral_deposited.referral WHERE referral_uses.userid = ' + pool.escape(userid) + ' GROUP BY referral_uses.referral', function(err1, row1) {
		if(err1) return callback(new Error('An error occurred while registering affiliates (2)'));

		if(row1.length <= 0) return callback(null);

		var commission_deposit = getAmountCommission(amount, getAffiliateCommission(getFormatAmount(row1[0].amount), type));

		pool.query('INSERT INTO `referral_wagered` SET `userid` = ' + pool.escape(userid) + ', `referral` = ' + pool.escape(row1[0].referral) + ', `amount` = ' + amount + ', `commission` = ' + commission_deposit + ', `time` = ' + pool.escape(time()), function(err2, row2){
			if(err2) return callback(new Error('An error occurred while registering affiliates (3)'));

			pool.query('UPDATE `referral_codes` SET `available` = `available` + ' + commission_deposit + ' WHERE `userid` = ' + pool.escape(row1[0].referral), function(err3, row3){
				if(err3) return callback(new Error('An error occurred while registering affiliates (4)'));

				if(type != 'deposit') return callback(null);

				pool.query('INSERT INTO `referral_deposited` SET `userid` = ' + pool.escape(userid) + ', `referral` = ' + pool.escape(row1[0].referral) + ', `amount` = ' + amount + ', `commission` = ' + commission_deposit + ', `time` = ' + pool.escape(time()), function(err4, row4){
					if(err4) return callback(new Error('An error occurred while registering affiliates (5)'));

					callback(null);
				});
			});
		});
	});
}

function registerDepositBonus(userid, amount, callback){
	pool.query('SELECT * FROM `deposit_uses` WHERE `userid` = ' + pool.escape(userid) + ' AND `removed` = 0', function(err1, row1) {
		if(err1) return callback(new Error('An error occurred while registering deposit bonus (1)'));

		if(row1.length <= 0) return callback(null);

		var bonus_deposit = getAmountCommission(amount, config.trading.deposit_bonus);

		editBalance(userid, bonus_deposit, 'deposit_bonus', function(err2, newbalance){
			if(err2) return callback(err2);

			pool.query('UPDATE `deposit_codes` SET `uses` = `uses` + 1, `amount` = `amount` + ' + bonus_deposit + ' WHERE `id` = ' + pool.escape(row1[0].bonusid) + ' AND `removed` = 0', function(err3) {
				if(err3) return callback(new Error('An error occurred while registering deposit bonus (2)'));

				pool.query('INSERT INTO `deposit_bonuses` SET `userid` = ' + pool.escape(userid) + ', `bonusid` = ' + pool.escape(row1[0].bonusid) + ', `amount` = ' + bonus_deposit + ', `time` = ' + pool.escape(time()), function(err4) {
					if(err4) return callback(new Error('An error occurred while registering deposit bonus (3)'));

					callback(null, newbalance);
				});
			});
		});
	});
}

function unsetRestrictionAccount(user, socket, data, callback) {
	pool.query('SELECT * FROM `users_restrictions` WHERE `removed` = 0 AND `restriction` = ' + pool.escape(data.restriction) + ' AND (`expire` = -1 OR `expire` > ' + pool.escape(time()) + ') AND `userid` = ' + pool.escape(data.userid), function(err1, row1) {
		if(err1) return callback(new Error('An error occurred while unsetting restriction account (1)'));

		if(row1.length <= 0) return callback(new Error('This user don\'t have this restriction!'));

		pool.query('UPDATE `users_restrictions` SET `removed` = 1 WHERE `removed` = 0 AND `restriction` = ' + pool.escape(data.restriction) + ' AND (`expire` = -1 OR `expire` > ' + pool.escape(time()) + ') AND `userid` = '+ pool.escape(data.userid), function(err2, row2){
			if(err2) return callback(new Error('An error occurred while unsetting restriction account (2)'));

			if(row2.affectedRows <= 0) return callback(new Error('An error occurred while unsetting restriction account (3)'));

			callback(null);
		});
	});
}

function setRestrictionAccount(user, socket, data, chat, callback) {
	var time_restriction = getTimeString(data.time);
	if(time_restriction == 0) return callback(new Error('Invalid restriction time!'));

	pool.query('SELECT `name` FROM `users` WHERE `userid` = ' + pool.escape(data.userid), function(err1, row1) {
		if(err1) return callback(new Error('An error occurred while setting restriction account (1)'));

		if(row1.length == 0) return callback(new Error('Unknown user!'));

		pool.query('SELECT * FROM `users_restrictions` WHERE `removed` = 0 AND `restriction` = ' + pool.escape(data.restriction) + ' AND (`expire` = -1 OR `expire` > ' + pool.escape(time()) + ') AND `userid` = ' + pool.escape(data.userid), function(err2, row2) {
			if(err2) return callback(new Error('An error occurred while setting restriction account (2)'));

			if(row2.length > 0) return callback(new Error('This user have already this restriction!'));

			pool.query('INSERT INTO `users_restrictions` SET `userid` = ' + pool.escape(data.userid) + ', `restriction` = ' + pool.escape(data.restriction) + ', `reason` = ' + pool.escape(data.reason) + ', `byuserid` = '+ pool.escape(user.userid) + ', `expire` = ' + pool.escape(time_restriction) + ', `time` = '+ pool.escape(time()), function(err3){
				if(err3) return callback(new Error('An error occurred while setting restriction account (3)'));

				if(chat){
					if(data.restriction == 'play') var text_message = 'User ' + row1[0].name + ' was play banned by ' + user.name + ' for ' + data.reason + '. The restriction expires ' + ((time_restriction == -1) ? 'never' : makeDate(new Date(time_restriction * 1000))) + '.';
					else if(data.restriction == 'trade') var text_message = 'User ' + row1[0].name + ' was trade banned by ' + user.name + ' for ' + data.reason + '. The restriction expires ' + ((time_restriction == -1) ? 'never' : makeDate(new Date(time_restriction * 1000))) + '.';
					else if(data.restriction == 'site') var text_message = 'User ' + row1[0].name + ' was site banned by ' + user.name + ' for ' + data.reason + '. The restriction expires ' + ((time_restriction == -1) ? 'never' : makeDate(new Date(time_restriction * 1000))) + '.';
					else if(data.restriction == 'mute') var text_message = 'User ' + row1[0].name + ' was muted by ' + user.name + ' for ' + data.reason + '. The restriction expires ' + ((time_restriction == -1) ? 'never' : makeDate(new Date(time_restriction * 1000))) + '.';

					chatService.writeSystemMessage(text_message, 'all', true, null);
				}

				callback(null);
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserTransactions(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `users_transactions` WHERE `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user transactions (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_transactions', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `service`, `amount`, `time` FROM `users_transactions` WHERE `userid` = ' + pool.escape(userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user transactions (2)'
                });

				return cooldown(false, true);
			}

			row2.reverse();

            var list = row2.map(a => ({
                id: a.id,
                service: a.service,
                amount: getFormatAmount(a.amount),
                date: makeDate(new Date(a.time * 1000))
            }));

            list.reverse();

            emitSocketToUser(socket, 'pagination', 'user_transactions', {
                list: list,
                pages: pages,
                page: page
            });

            cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserDeposits(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "deposit" AND `refill` = 0 UNION ALL SELECT COUNT(*) AS `count` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "deposit"', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user deposits (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1.reduce((acc, cur) => acc + cur.count, 0) / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_deposits', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `tradeofferid` AS `id`, `status`, `amount`, IF(status = 3, amount, 0) AS `paid`, "steam" AS `method`, `game`, `time` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "deposit" AND `refill` = 0 UNION ALL SELECT `transactionid` AS `id`, `status`, `amount`, `paid` * `exchange` AS `paid`, "crypto" AS `method`, `currency` AS `game`, `time` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "deposit" ORDER BY `time` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user deposits (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var status = {
                    'crypto': item.status == 5 ? 'completed' : item.status == 4 ? 'partially_paid' : item.status < 0 ? 'declined' : 'pending',
                    'steam': item.status == 3 ? 'completed' : item.status == 2 ? 'clearing' : item.status < 0 ? 'declined' : 'pending'
                }[item.method];

                return {
                    id: item.id || '-',
                    amount: getFormatAmount(item.amount),
                    paid: getFormatAmount(item.paid),
                    method: item.game,
                    status: status,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_deposits', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserWithdrawals(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "withdraw" AND `refill` = 0 UNION ALL SELECT COUNT(*) AS `count` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "withdraw"', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user withdrawals (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1.reduce((acc, cur) => acc + cur.count, 0) / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_withdrawals', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `tradeofferid` AS `id`, `status`, `amount`, "steam" AS `method`, `game`, `time` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "withdraw" AND `refill` = 0 UNION ALL SELECT `transactionid` AS `id`, `status`, `amount`, "crypto" AS `method`, `currency` AS `game`, `time` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(userid) + ' AND `type` = "withdraw" ORDER BY `time` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user withdrawals (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var status = {
                    'crypto': item.status == 4 ? 'completed' : item.status < 0 ? 'declined' : 'pending',
                    'steam': item.status == 3 ? 'completed' : item.status == 2 ? 'clearing' : item.status < 0 ? 'declined' : 'pending'
                }[item.method];

                return {
                    id: item.id || '-',
                    amount: getFormatAmount(item.amount),
                    method: item.game,
                    status: status,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_withdrawals', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserRouletteHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `roulette_bets` INNER JOIN `roulette_rolls` ON roulette_bets.gameid = roulette_rolls.id WHERE roulette_bets.userid = ' + pool.escape(userid) + ' AND roulette_rolls.ended = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user roulette history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_roulette_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT roulette_bets.id, roulette_bets.amount, roulette_bets.color, roulette_rolls.roll, roulette_bets.time FROM `roulette_bets` INNER JOIN `roulette_rolls` ON roulette_bets.gameid = roulette_rolls.id WHERE roulette_bets.userid = ' + pool.escape(userid) + ' AND roulette_rolls.ended = 1 ORDER BY roulette_bets.id DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user roulette history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var colors = [];

                if(item.roll == 0) colors.push('green');
                else if(item.roll >= 1 && item.roll <= 7) colors.push('red');
                else if(item.roll >= 8 && item.roll <= 14) colors.push('black');

                if(item.roll == 4 || item.roll == 11) colors.push('bait');

                var amount = getFormatAmount(item.amount);
                var winnings = 0;
                if(colors.includes(item.color)) winnings = getFormatAmount(amount * config.games.games.roulette.multipliers[item.color]);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    option: item.color,
                    amount: amount,
                    profit: profit,
                    status: colors.includes(item.color) ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_roulette_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserDiceHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `dice_bets` WHERE `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user dice history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_dice_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `multiplier`, `roll`, `mode`, `chance`, `time` FROM `dice_bets` WHERE `userid` = ' + pool.escape(userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user dice history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var roll = roundedToFixed(item.roll, 2);
                var chance = roundedToFixed(item.chance, 2);

                var win = false;

                if(item.mode == 'under' && roll < chance) win = true;
                if(item.mode == 'over' && roll >= roundedToFixed(100 - chance, 2)) win = true;

                var amount = getFormatAmount(item.amount);
                var winnings = 0;
                if(win) winnings = getFormatAmount(amount * roundedToFixed(item.multiplier, 2));

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    roll: roll,
                    amount: amount,
                    profit: profit,
                    status: win ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_dice_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserUnboxingHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `unboxing_bets` WHERE `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user unboxing history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_unboxing_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `time` FROM `unboxing_bets` WHERE `userid` = ' + pool.escape(userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user unboxing history (1)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winning = getFormatAmount(JSON.parse(item.winning)[0].price);

                return {
                    id: item.id,
                    amount: amount,
                    winning: winning,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_unboxing_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserCasebattleHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `casebattle_bets` INNER JOIN `casebattle_games` ON casebattle_bets.gameid = casebattle_games.id WHERE casebattle_bets.userid = ' + pool.escape(userid) + ' AND casebattle_bets.canceled = 0 AND casebattle_games.canceled = 0 AND casebattle_games.ended = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user casebattle history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_casebattle_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT casebattle_bets.id, MAX(IF(casebattle_bets.position = casebattle_winnings.position, 1, 0)) AS `status`, casebattle_games.amount, MAX(IF(casebattle_bets.position = casebattle_winnings.position, casebattle_winnings.items, 0)) AS `items`, MAX(IF(casebattle_bets.position = casebattle_winnings.position, casebattle_winnings.amount, 0)) AS `winnings`, casebattle_bets.creator, casebattle_games.mode, casebattle_games.free, casebattle_bets.time FROM `casebattle_bets` INNER JOIN `casebattle_games` ON casebattle_bets.gameid = casebattle_games.id INNER JOIN `casebattle_winnings` ON casebattle_winnings.gameid = casebattle_games.id WHERE casebattle_bets.userid = ' + pool.escape(userid) + ' AND casebattle_bets.canceled = 0 AND casebattle_games.canceled = 0 AND casebattle_games.ended = 1 GROUP BY casebattle_bets.id ORDER BY casebattle_bets.id DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user casebattle history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);

                if(parseInt(item.creator) && parseInt(item.free)){
                    var total_players = [ 2, 3, 4, 4 ][parseInt(item.mode)];

                    amount = getFormatAmount(amount * total_players);
                } else if(parseInt(item.free)) amount = 0;

                var winning = 0;
                if(parseInt(item.status)) winning = getFormatAmount(JSON.parse(item.items).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0) + getFormatAmount(item.winnings));

                return {
                    id: item.id,
                    amount: amount,
                    winning: winning,
                    status: parseInt(item.status) ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_casebattle_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserUpgraderHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `upgrader_bets` WHERE `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user upgrader history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_upgrader_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `items`, `amount`, `winning`, `roll`, `game`, `chance`, `time` FROM `upgrader_bets` WHERE `userid` = ' + pool.escape(userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user upgrader history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var roll = roundedToFixed(item.roll, 2);
                var chance = roundedToFixed(item.chance, 2);

                var win = false;

                if(item.game == 'under' && roll < chance) win = true;
                if(item.game == 'over' && roll >= roundedToFixed(100 - chance, 2)) win = true;

                var amount = getFormatAmount(JSON.parse(item.items).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0) + getFormatAmount(item.amount));
                var winnings = 0;
                if(win) winnings = JSON.parse(item.winning).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    roll: roll,
                    amount: amount,
                    profit: profit,
                    status: win ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_upgrader_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserTowerHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `tower_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user tower history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_tower_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `difficulty`, `time` FROM `tower_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user tower history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(item.winning);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    difficulty: item.difficulty,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_tower_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserMinesweeperHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `minesweeper_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user minesweeper history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_minesweeper_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `bombs`, `time` FROM `minesweeper_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user minesweeper history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(item.winning);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    bombs: item.bombs,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_minesweeper_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserBlackjackHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `blackjack_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user blackjack history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_blackjack_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `result`, `player_hand`, `dealer_hand`, `time` FROM `blackjack_bets` WHERE `userid` = ' + pool.escape(userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user blackjack history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
				var amount = getFormatAmount(item.amount);
				var winnings = getFormatAmount(item.winning);
				var profit = getFormatAmount(winnings - amount);

				var player = [];
				var dealer = [];

				try { player = item.player_hand ? JSON.parse(item.player_hand) : []; } catch (e) {}
				try { dealer = item.dealer_hand ? JSON.parse(item.dealer_hand) : []; } catch (e) {}

				return {
					id: item.id,
					result: item.result || '-',
					player: player,
					dealer: dealer,
					amount: amount,
					profit: profit,
					status: profit > 0 ? 'win' : (profit < 0 ? 'loss' : 'push'),
					date: makeDate(new Date(item.time * 1000))
				};
			});

			emitSocketToUser(socket, 'pagination', 'user_blackjack_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserPlinkoHistory(user, socket, page, userid, cooldown){
	cooldown(true, true);

    if(!haveRankPermission('view_user', user.rank)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You don\'t have permission to use that!'
        });

        return cooldown(false, true);
    }

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `plinko_bets` WHERE `userid` = ' + pool.escape(userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user plinko history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'user_plinko_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `multiplier`, `difficulty`, `rows`, `time` FROM `plinko_bets` WHERE `userid` = ' + pool.escape(userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user plinko history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(amount * roundedToFixed(item.multiplier, 2));

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    difficulty: item.difficulty,
                    rows: item.rows,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'user_plinko_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getUserInventory(user, socket, page, order, game, search, userid, cooldown){
	cooldown(true, true);

	var order_allowed = [ 0, 1, 2, 3, 4 ];
	if(!order_allowed.includes(order)){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid order!'
		});

		return cooldown(false, true);
	}

	var game_allowed = [ 'cs2', 'rust' ];
	if(!game_allowed.includes(game)){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid game!'
		});

		return cooldown(false, true);
	}

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);
	search = search.trim();

    pool.query('SELECT `private` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err1, row1) {
        if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user inventory (1)'
            });

			return cooldown(false, true);
		}

        if(row1.length <= 0) {
            emitSocketToUser(socket, 'message', 'error', {
				message: 'Unknown user!'
			});

			return cooldown(false, true);
        }

        var private = parseInt(row1[0].private);

        if(private && !haveRankPermission('view_user', user.rank)){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'You don\'t have permission to use that!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT `id`, `status`, `itemid`, `time` FROM `users_items` WHERE `userid` = ' + pool.escape(userid), function(err2, row2){
            if(err2){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user inventory (2)'
                });

                return cooldown(false, true);
            }

            var listitems = row2.filter(a => itemsService.items[a.itemid].game == game).map(a => ({
                id: a.id,
                status: parseInt(a.status),
                itemid: a.itemid,
                name: itemsService.items[a.itemid].name,
                price: getFormatAmount(itemsService.items[a.itemid].price),
                time: parseInt(a.time)
            }));

            listitems = listitems.filter(a => a.name.toLowerCase().indexOf(search.toLowerCase()) >= 0);

            var pages = Math.ceil(listitems.length / 100);

            if(pages <= 0){
                emitSocketToUser(socket, 'pagination', 'user_inventory', {
                    list: [],
                    pages: 1,
                    page: 1
                });

                return cooldown(false, false);
            }

            if(page <= 0 || page > pages) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Invalid page!'
                });

                return cooldown(false, true);
            }

            if(order == 0) listitems.sort((a, b) => b.time - a.time );
            else if(order == 1) listitems.sort((a, b) => a.name.localeCompare(b.name));
            else if(order == 2) listitems.sort((a, b) => b.name.localeCompare(a.name));
            else if(order == 3) listitems.sort((a, b) => a.price - b.price );
            else if(order == 4) listitems.sort((a, b) => b.price - a.price );

            var result = listitems.slice((page - 1) * 100, page * 100);

            var list = result.map(a => ({
                id: a.id,
                status: a.status,
                name: itemsService.items[a.itemid].name,
                image: itemsService.items[a.itemid].image,
                price: getFormatAmount(itemsService.items[a.itemid].price),
                color: getColorByQuality(itemsService.items[a.itemid].quality)
            }));

            emitSocketToUser(socket, 'pagination', 'user_inventory', {
                list: list,
                pages: pages,
                page: page
            });

            cooldown(false, false);
        });
    });
}

/* ----- CLIENT USAGE ----- */
function getAffiliatesReferrals(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

    pool.query('SELECT COUNT(*) AS `count` FROM `referral_uses` LEFT JOIN (SELECT `userid`, SUM(`amount`) AS `amount`, SUM(`commission`) AS `commission` FROM `referral_deposited` WHERE `referral` = ' + pool.escape(user.userid) + ' GROUP BY `userid`) `deposited` ON referral_uses.userid = deposited.userid LEFT JOIN (SELECT `userid`, SUM(`amount`) AS `amount`, SUM(`commission`) AS `commission` FROM `referral_wagered` WHERE `referral` = ' + pool.escape(user.userid) + ' GROUP BY `userid`) `wagered` ON referral_uses.userid = wagered.userid WHERE referral_uses.referral = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting user plinko history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'affiliates_referrals', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT referral_uses.userid, COALESCE(deposited.amount, 0) AS `deposited`, COALESCE(deposited.commission, 0) AS `commission_deposited`, COALESCE(wagered.amount, 0) AS `wagered`, COALESCE(wagered.commission, 0) AS `commission_wagered` FROM `referral_uses` LEFT JOIN (SELECT `userid`, SUM(`amount`) AS `amount`, SUM(`commission`) AS `commission` FROM `referral_deposited` WHERE `referral` = ' + pool.escape(user.userid) + ' GROUP BY `userid`) `deposited` ON referral_uses.userid = deposited.userid LEFT JOIN (SELECT `userid`, SUM(`amount`) AS `amount`, SUM(`commission`) AS `commission` FROM `referral_wagered` WHERE `referral` = ' + pool.escape(user.userid) + ' GROUP BY `userid`) `wagered` ON referral_uses.userid = wagered.userid WHERE referral_uses.referral = ' + pool.escape(user.userid) + ' ORDER BY COALESCE(deposited.amount, 0) + COALESCE(wagered.amount, 0) DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting user plinko history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                return {
                    userid: item.userid,
                    wagered: roundedToFixed(item.wagered, 5),
                    deposited: roundedToFixed(item.deposited, 5),
                    commissions: {
                        wagered: roundedToFixed(item.commission_wagered, 5),
                        deposited: roundedToFixed(item.commission_deposited, 5),
                        total: roundedToFixed(item.commission_wagered + item.commission_deposited, 5),
                    }
                };
            });

			emitSocketToUser(socket, 'pagination', 'affiliates_referrals', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getItemsInventory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT `itemid` FROM `users_items` WHERE `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting items inventory (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1.length / 100);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'inventory_items', {
				list: [],
				pages: 1,
				page: 1,
				inventory: {
					value: 0,
					count: 0
				}
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `itemid` FROM `users_items` WHERE `status` = 0 AND `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 100 OFFSET ' + pool.escape(page * 100 - 100), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting items inventory (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(a => ({
				id: a.id,
				name: itemsService.items[a.itemid].name,
				image: itemsService.items[a.itemid].image,
				price: getFormatAmount(itemsService.items[a.itemid].price),
				color: getColorByQuality(itemsService.items[a.itemid].quality)
			}));

			var value = getFormatAmount(row1.reduce((acc, val) => acc + itemsService.items[val.itemid].price, 0));

			emitSocketToUser(socket, 'pagination', 'inventory_items', {
				list: list,
				pages: pages,
				page: page,
				inventory: {
					value: value,
					count: list.length
				}
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function sellItemInventory(user, socket, id, cooldown){
	cooldown(true, true);

	if(isNaN(Number(id))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid item!'
		});

		return cooldown(false, true);
	}

	id = parseInt(id);

	pool.query('SELECT `itemid`, `reward` FROM `users_items` WHERE `id` = ' + pool.escape(id) + ' AND `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while selling item inventory (1)'
            });

			return cooldown(false, true);
		}

		if(row1.length <= 0){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid item. Item not found!'
			});

			return cooldown(false, true);
		}

		pool.query('UPDATE `users_items` SET `status` = -1 WHERE `id` = ' + pool.escape(id) + ' AND `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while selling item inventory (2)'
                });

				return cooldown(false, true);
			}

			if(row2.affectedRows <= 0){
				emitSocketToUser(socket, 'message', 'error', {
					message: 'Invalid item. Item not found!'
				});

				return cooldown(false, true);
			}

			var amount = getFormatAmount(itemsService.items[row1[0].itemid].price);

			pool.query('INSERT INTO `users_items_transactions` SET `userid` = ' + pool.escape(user.userid) + ', `service` = ' + pool.escape("sell_item") + ', `amount` = ' + -amount + ', `itemid` = ' + pool.escape(id) + ', `time` = ' + pool.escape(time()), function(err3){
				if(err3) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while selling item inventory (3)'
                    });

					return cooldown(false, true);
				}

				editBalance(user.userid, amount, 'sell_item', function(err4, newbalance){
					if(err4) {
						emitSocketToUser(socket, 'message', 'error', {
                            message: err4.message
                        });

						return cooldown(false, true);
					}

                    var rollover = parseInt(row1[0].reward) ? amount : 0;

                    pool.query('UPDATE `users` SET `rollover` = `rollover` + ' + rollover + ' WHERE `userid` = ' + pool.escape(user.userid), function(err5) {
                        if(err5) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while selling item inventory (4)'
                            });

                            return cooldown(false, true);
                        }

                        pool.query('SELECT `itemid` FROM `users_items` WHERE `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err6, row6){
                            if(err6){
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while selling item inventory (5)'
                                });

                                return cooldown(false, true);
                            }

                            var value = getFormatAmount(row6.reduce((acc, val) => acc + itemsService.items[val.itemid].price, 0));

                            emitSocketToUser(socket, 'inventory', 'sell_item', {
                                id: id,
                                inventory: {
                                    value: value,
                                    count: row6.length
                                }
                            });

                            emitSocketToUser(socket, 'message', 'success', {
                                message: 'Item successfully sold!'
                            });

                            updateBalance(user.userid, 'main', newbalance);

                            cooldown(false, false);
                        });
				    });
				});
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function sellAllInventory(user, socket, cooldown){
	cooldown(true, true);

	pool.query('SELECT `id`, `itemid`, `reward` FROM `users_items` WHERE `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while selling all inventory (1)'
            });

			return cooldown(false, true);
		}

		if(row1.length <= 0){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'No available items in inventory!'
			});

			return cooldown(false, true);
		}

		sellAllInventoryItem(user, 0, row1, [], function(err2, items_success){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: err2.message
                });

				return cooldown(false, true);
			}

			var amount_sold = getFormatAmount(items_success.reduce((acc, val) => acc + itemsService.items[val.itemid].price, 0));

			editBalance(user.userid, amount_sold, 'sell_items', function(err3, newbalance){
				if(err3) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: err3.message
                    });

					return cooldown(false, true);
				}

                var rollover = getFormatAmount(items_success.filter(a => a.reward).reduce((acc, val) => acc + itemsService.items[val.itemid].price, 0));

                pool.query('UPDATE `users` SET `rollover` = `rollover` + ' + rollover + ' WHERE `userid` = ' + pool.escape(user.userid), function(err4) {
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while selling all inventory (2)'
                        });

                        return cooldown(false, true);
                    }

                    emitSocketToUser(socket, 'inventory', 'sell_items', {
                        ids: items_success.slice().map(a => a.id)
                    });

                    emitSocketToUser(socket, 'message', 'success', {
                        message: 'All items successfully sold!'
                    });

                    updateBalance(user.userid, 'main', newbalance);

                    cooldown(false, false);
			    });
			});
		});
	});
}

function sellAllInventoryItem(user, index, items, items_success, callback){
	if(index >= items.length) return callback(null, items_success);

	pool.query('UPDATE `users_items` SET `status` = -1 WHERE `id` = ' + pool.escape(items[index].id) + ' AND `status` = 0 AND `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1) return callback(new Error('An error occurred while selling all inventory item (1)'));

		if(row1.affectedRows <= 0) return callback(new Error('An error occurred while selling all inventory item (2)'));

		var amount = getFormatAmount(itemsService.items[items[index].itemid]);

		pool.query('INSERT INTO `users_items_transactions` SET `userid` = ' + pool.escape(user.userid) + ', `service` = ' + pool.escape("sell_item") + ', `amount` = ' + -amount + ', `itemid` = ' + pool.escape(items[index].id) + ', `time` = ' + pool.escape(time()), function(err2){
			if(err2) return callback(new Error('An error occurred while selling all inventory item (3)'));

			items_success.push({
				id: items[index].id,
				itemid: items[index].itemid,
                reward: parseInt(items[index].reward)
			});

			sellAllInventoryItem(user, index + 1, items, items_success, callback);
		});
	});
}

module.exports = {
	updateBalance, updateLevel,
    getBalance, editBalance, addItems,
    registerAffiliates, registerDepositBonus,
    unsetRestrictionAccount, setRestrictionAccount,
	registerOriginalBet,
    finishOriginalBet,
    refundOriginalBet,
	getUserTransactions, getUserDeposits, getUserWithdrawals, getUserRouletteHistory, getUserDiceHistory, getUserUnboxingHistory, getUserCasebattleHistory, getUserUpgraderHistory, getUserTowerHistory, getUserMinesweeperHistory, getUserBlackjackHistory, getUserPlinkoHistory, getUserInventory,
    getAffiliatesReferrals,
    getItemsInventory, sellItemInventory, sellAllInventory, sellAllInventoryItem
};