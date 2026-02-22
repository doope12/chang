var crypto = require('crypto');

var { pool } = require('@/lib/database.js');
var { emitSocketToUser, emitSocketToRoom } = require('@/lib/socket.js');
var { loggerDebug, loggerTrace, loggerInfo } = require('@/lib/logger.js');

var chatService = (({ writeSystemMessage }) => ({ writeSystemMessage }))(require('@/services/chatService.js'));
var userService = (({ updateBalance, updateLevel, getBalance, registerOriginalBet, finishOriginalBet }) => ({ updateBalance, updateLevel, getBalance, registerOriginalBet, finishOriginalBet }))(require('@/services/userService.js'));
var fairService = (({ getUserSeeds, getCombinedSeed, generateSaltHash, getShuffle }) => ({ getUserSeeds, getCombinedSeed, generateSaltHash, getShuffle }))(require('@/services/fairService.js'));

var { time } = require('@/utils/formatDate.js');
var { roundedToFixed, getFormatAmount, getFormatAmountString, verifyFormatAmount } = require('@/utils/formatAmount.js');

var config = require('@/config/config.js');

var games = {};

function loadGames(){
    loggerDebug('[BLACKJACK] Loading Games');

    pool.query('SELECT * FROM `blackjack_bets` WHERE `ended` = 0', function(err1, row1) {
        if(err1) {
            loggerInfo('[BLACKJACK] Error In Loading Games');

            return setTimeout(function(){
                loadGames();
            }, 1000);
        }

        if(row1.length <= 0) return;

        row1.forEach(function(bet){
            if(games[bet.userid] !== undefined) return;

            var deck = [];
            var player = [];
            var dealer = [];

            try {
                deck = JSON.parse(bet.deck);
            } catch (e) {}

            try {
                player = JSON.parse(bet.player_hand);
            } catch (e) {}

            try {
                dealer = JSON.parse(bet.dealer_hand);
            } catch (e) {}

            games[bet.userid] = {
                id: bet.id,
                amount: getFormatAmount(bet.amount),
                player: player,
                dealer: dealer,
                deck: deck,
                deck_index: parseInt(bet.deck_index),
                fair: {
                    server_seedid: bet.server_seedid,
                    client_seedid: bet.client_seedid,
                    nonce: bet.nonce
                }
            };
        });
    });
}

function createDeck(){
    var suits = [ 'S', 'H', 'D', 'C' ];
    var ranks = [ 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K' ];
    var deck = [];

    suits.forEach(function(suit){
        ranks.forEach(function(rank){
            deck.push(rank + suit);
        });
    });

    return deck;
}

function getCardValue(card){
    var rank = card.slice(0, -1);

    if(rank === 'A') return 11;
    if([ 'K', 'Q', 'J' ].includes(rank)) return 10;

    return parseInt(rank);
}

function getHandValue(hand){
    var total = 0;
    var aces = 0;
    var soft = false;

    hand.forEach(function(card){
        var rank = card.slice(0, -1);

        if(rank === 'A') aces++;
        else total += getCardValue(card);
    });

    for(var i = 0; i < aces; i++){
        if(total + 11 <= 21 - (aces - 1 - i)) {
            total += 11;
            soft = true;
        } else total += 1;
    }

    return { total, soft };
}

function isBlackjack(hand){
    if(hand.length !== 2) return false;

    return getHandValue(hand).total === 21;
}

function dealerShouldDraw(value){
    if(value.total < 17) return true;

    if(value.total === 17 && value.soft && !config.games.games.blackjack.dealer_stand_soft_17) return true;

    return false;
}

function drawCard(game){
    var card = game.deck[game.deck_index];
    game.deck_index += 1;

    return card;
}

function getServerSeedHash(server_seed){
    return crypto.createHash('sha256').update(server_seed).digest('hex');
}

function getPayoutMultiplier(result){
    if(result === 'blackjack') return config.games.games.blackjack.payouts.blackjack;
    if(result === 'win') return config.games.games.blackjack.payouts.win;
    if(result === 'push') return config.games.games.blackjack.payouts.push;

    return 0;
}

function getWinningAmount(amount, result){
    var multiplier = getPayoutMultiplier(result);

    if(multiplier > 1){
        multiplier = multiplier * (100 - config.games.house_edge.blackjack) / 100;
    }

    return getFormatAmount(amount * multiplier);
}

function buildClientState(game, revealDealer, revealFair){
    var playerValue = getHandValue(game.player);
    var dealerValue = getHandValue(game.dealer);

    var dealerHand = revealDealer ? game.dealer : [ game.dealer[0] ];

    return {
        id: game.id,
        active: true,
        amount: game.amount,
        player: game.player,
        dealer: dealerHand,
        player_total: playerValue.total,
        dealer_total: revealDealer ? dealerValue.total : null,
        dealer_hidden: !revealDealer,
        can_hit: revealDealer ? false : playerValue.total < 21,
        can_double: revealDealer ? false : (game.player.length === 2 && !game.doubled),
        fair: revealFair ? {
            server_seed_hashed: game.fair.server_seed_hashed,
            server_seed: game.fair.server_seed,
            client_seed: game.fair.client_seed,
            nonce: game.fair.nonce,
            combined_seed: game.fair.combined_seed,
            salt: game.fair.salt,
            deck: game.fair.deck
        } : {
            server_seed_hashed: game.fair.server_seed_hashed,
            client_seed: game.fair.client_seed,
            nonce: game.fair.nonce
        }
    };
}

function updateGameState(game, callback){
    pool.query('UPDATE `blackjack_bets` SET `amount` = ' + pool.escape(game.amount) + ', `player_hand` = ' + pool.escape(JSON.stringify(game.player)) + ', `dealer_hand` = ' + pool.escape(JSON.stringify(game.dealer)) + ', `deck_index` = ' + pool.escape(game.deck_index) + ' WHERE `id` = ' + pool.escape(game.id), function(err1){
        if(err1) return callback(new Error('An error occurred while updating blackjack bet (1)'));

        callback(null);
    });
}

function finishGame(user, socket, game, result){
    var winning = getWinningAmount(game.amount, result);

    pool.query('UPDATE `blackjack_bets` SET `amount` = ' + pool.escape(game.amount) + ', `winning` = ' + pool.escape(winning) + ', `result` = ' + pool.escape(result) + ', `player_hand` = ' + pool.escape(JSON.stringify(game.player)) + ', `dealer_hand` = ' + pool.escape(JSON.stringify(game.dealer)) + ', `deck_index` = ' + pool.escape(game.deck_index) + ', `ended` = 1 WHERE `id` = ' + pool.escape(game.id), function(err1){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while finishing blackjack bet (1)'
            });

            return;
        }

        userService.finishOriginalBet(user.userid, game.amount, winning, winning, [], 'blackjack', {
            active: true,
            visible: true,
            gameid: game.id,
            countdown: 0
        }, function(err2, newxp, newbalance){
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: err2.message
                });

                return;
            }

            var profit = getFormatAmount(winning - game.amount);

            emitSocketToUser(socket, 'blackjack', 'result', {
                result: result,
                total: winning,
                profit: profit,
                game: buildClientState(game, true, true)
            });

            delete games[user.userid];

            userService.updateLevel(user.userid, newxp);
            userService.updateBalance(user.userid, 'main', newbalance);

            if(winning >= config.games.winning_to_chat){
                var send_message = user.name + ' won ' + getFormatAmountString(winning) + ' at blackjack!';
                chatService.writeSystemMessage(send_message, 'all', true, null);
            }

            loggerTrace('[BLACKJACK] Result registered. ' + user.name + ' result: ' + result + ' winning $' + getFormatAmountString(winning));
        });
    });
}

function resolveDealer(game){
    while(true){
        var value = getHandValue(game.dealer);

        if(dealerShouldDraw(value)) game.dealer.push(drawCard(game));
        else break;
    }
}

function evaluateResult(game){
    var playerValue = getHandValue(game.player).total;
    var dealerValue = getHandValue(game.dealer).total;

    if(playerValue > 21) return 'loss';
    if(dealerValue > 21) return 'win';

    if(playerValue > dealerValue) return 'win';
    if(playerValue < dealerValue) return 'loss';

    return 'push';
}

/* ----- CLIENT USAGE ----- */
function placeBet(user, socket, amount, cooldown){
    cooldown(true, true);

    if(games[user.userid] !== undefined) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You\'ve already started a game!'
        });

        return cooldown(false, true);
    }

    verifyFormatAmount(amount, function(err1, amount){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: err1.message
            });

            return cooldown(false, true);
        }

        fairService.getUserSeeds(user.userid, function(err2, fair){
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: err2.message
                });

                return cooldown(false, true);
            }

            if(amount < config.app.intervals.amounts['blackjack'].min || amount > config.app.intervals.amounts['blackjack'].max) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Invalid bet amount [' + getFormatAmountString(config.app.intervals.amounts['blackjack'].min) + '-' + getFormatAmountString(config.app.intervals.amounts['blackjack'].max) + ']'
                });

                return cooldown(false, true);
            }

            userService.getBalance(user.userid, function(err3, balance){
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: err3.message
                    });

                    return cooldown(false, true);
                }

                if(balance < amount) {
                    emitSocketToRoom(user.userid, 'modal', 'insufficient_balance', {
                        amount: getFormatAmount(amount - balance)
                    });

                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'You don\'t have enough money'
                    });

                    return cooldown(false, true);
                }

                userService.registerOriginalBet(user.userid, amount, [], 'blackjack', function(err4, newbalance){
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: err4.message
                        });

                        return cooldown(false, true);
                    }

                    var deck = createDeck();

                    var combinedSeed = fairService.getCombinedSeed(fair.server_seed, fair.client_seed, fair.nonce);
                    var salt = fairService.generateSaltHash(combinedSeed);
                    var shuffle = fairService.getShuffle(salt, deck.length);
                    var shuffled = shuffle.map(function(index){ return deck[index]; });

                    var game = {
                        id: null,
                        amount: amount,
                        player: [],
                        dealer: [],
                        deck: shuffled,
                        deck_index: 0,
                        doubled: false,
                        fair: {
                            server_seed: fair.server_seed,
                            server_seed_hashed: getServerSeedHash(fair.server_seed),
                            client_seed: fair.client_seed,
                            nonce: fair.nonce,
                            combined_seed: combinedSeed,
                            salt: salt,
                            deck: shuffled,
                            server_seedid: fair.server_seedid,
                            client_seedid: fair.client_seedid
                        }
                    };

                    game.player.push(drawCard(game));
                    game.dealer.push(drawCard(game));
                    game.player.push(drawCard(game));
                    game.dealer.push(drawCard(game));

                    pool.query('INSERT INTO `blackjack_bets` SET `userid` = ' + pool.escape(user.userid) + ', `name` = ' + pool.escape(user.name) + ', `avatar` = ' + pool.escape(user.avatar) + ', `xp` = ' + parseInt(user.xp) + ', `amount` = ' + pool.escape(game.amount) + ', `player_hand` = ' + pool.escape(JSON.stringify(game.player)) + ', `dealer_hand` = ' + pool.escape(JSON.stringify(game.dealer)) + ', `deck` = ' + pool.escape(JSON.stringify(game.deck)) + ', `deck_index` = ' + pool.escape(game.deck_index) + ', `server_seedid` = ' + pool.escape(fair.server_seedid) + ', `client_seedid` = ' + pool.escape(fair.client_seedid) + ', `nonce` = ' + pool.escape(fair.nonce) + ', `time` = ' + pool.escape(time()), function(err5, row5){
                        if(err5) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while placing bet (1)'
                            });

                            return cooldown(false, true);
                        }

                        pool.query('UPDATE `users_seeds_server` SET `nonce` = `nonce` + 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `id` = ' + pool.escape(fair.server_seedid), function(err6){
                            if(err6) {
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while placing bet (2)'
                                });

                                return cooldown(false, true);
                            }

                            game.id = row5.insertId;

                            var playerBlackjack = isBlackjack(game.player);
                            var dealerBlackjack = isBlackjack(game.dealer);

                            games[user.userid] = game;

                            userService.updateBalance(user.userid, 'main', newbalance);

                            if(playerBlackjack || dealerBlackjack){
                                if(playerBlackjack && dealerBlackjack) return finishGame(user, socket, game, 'push');
                                if(playerBlackjack) return finishGame(user, socket, game, 'blackjack');
                                if(dealerBlackjack) return finishGame(user, socket, game, 'loss');
                            }

                            emitSocketToUser(socket, 'blackjack', 'bet_confirmed', {
                                game: buildClientState(game, false, false)
                            });

                            loggerTrace('[BLACKJACK] Bet registered. ' + user.name + ' did bet $' + getFormatAmountString(amount));

                            cooldown(false, false);
                        });
                    });
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function hit(user, socket, cooldown){
    cooldown(true, true);

    var game = games[user.userid];

    if(!game) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'The game is not started!'
        });

        return cooldown(false, true);
    }

    game.player.push(drawCard(game));

    updateGameState(game, function(err1){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: err1.message
            });

            return cooldown(false, true);
        }

        var playerValue = getHandValue(game.player).total;

        if(playerValue > 21) {
            return finishGame(user, socket, game, 'loss');
        }

        emitSocketToUser(socket, 'blackjack', 'update', {
            game: buildClientState(game, false, false)
        });

        cooldown(false, false);
    });
}

/* ----- CLIENT USAGE ----- */
function stand(user, socket, cooldown){
    cooldown(true, true);

    var game = games[user.userid];

    if(!game) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'The game is not started!'
        });

        return cooldown(false, true);
    }

    resolveDealer(game);

    updateGameState(game, function(err1){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: err1.message
            });

            return cooldown(false, true);
        }

        var result = evaluateResult(game);

        finishGame(user, socket, game, result);

        cooldown(false, false);
    });
}

/* ----- CLIENT USAGE ----- */
function doubleDown(user, socket, cooldown){
    cooldown(true, true);

    var game = games[user.userid];

    if(!game) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'The game is not started!'
        });

        return cooldown(false, true);
    }

    if(game.player.length !== 2 || game.doubled) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You can only double on your first move.'
        });

        return cooldown(false, true);
    }

    userService.getBalance(user.userid, function(err1, balance){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: err1.message
            });

            return cooldown(false, true);
        }

        if(balance < game.amount) {
            emitSocketToRoom(user.userid, 'modal', 'insufficient_balance', {
                amount: getFormatAmount(game.amount - balance)
            });

            emitSocketToUser(socket, 'message', 'error', {
                message: 'You don\'t have enough money'
            });

            return cooldown(false, true);
        }

        userService.registerOriginalBet(user.userid, game.amount, [], 'blackjack', function(err2, newbalance){
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: err2.message
                });

                return cooldown(false, true);
            }

            game.amount = getFormatAmount(game.amount * 2);
            game.doubled = true;

            game.player.push(drawCard(game));

            resolveDealer(game);

            updateGameState(game, function(err3){
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: err3.message
                    });

                    return cooldown(false, true);
                }

                userService.updateBalance(user.userid, 'main', newbalance);

                var result = evaluateResult(game);

                finishGame(user, socket, game, result);

                cooldown(false, false);
            });
        });
    });
}

function getUserState(userid){
    var game = games[userid];

    if(!game) return { active: false };

    return buildClientState(game, false, false);
}

module.exports = {
    games,
    loadGames,
    getUserState,
    placeBet,
    hit,
    stand,
    doubleDown
};
