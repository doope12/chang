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
    loggerDebug('[BACCARAT] Loading Games');

    pool.query('SELECT * FROM `baccarat_bets` WHERE `ended` = 0', function(err1, row1) {
        if(err1) {
            loggerInfo('[BACCARAT] Error In Loading Games');

            return setTimeout(function(){
                loadGames();
            }, 1000);
        }

        if(row1.length <= 0) return;

        row1.forEach(function(bet){
            if(games[bet.userid] !== undefined) return;

            var deck = [];
            var player_hand = [];
            var banker_hand = [];

            try {
                deck = JSON.parse(bet.deck);
            } catch (e) {}

            try {
                player_hand = JSON.parse(bet.player_hand);
            } catch (e) {}

            try {
                banker_hand = JSON.parse(bet.banker_hand);
            } catch (e) {}

            games[bet.userid] = {
                id: bet.id,
                amount: getFormatAmount(bet.amount),
                bet_type: bet.bet_type,
                player_hand: player_hand,
                banker_hand: banker_hand,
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

/* --- Baccarat card helpers --- */

function createDeck(){
    var suits = [ 'S', 'H', 'D', 'C' ];
    var ranks = [ 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K' ];
    var deck = [];

    // 8-deck shoe (standard Punto Banco)
    for(var d = 0; d < 8; d++){
        suits.forEach(function(suit){
            ranks.forEach(function(rank){
                deck.push(rank + suit);
            });
        });
    }

    return deck;
}

function getCardValue(card){
    var rank = card.slice(0, -1);

    if(rank === 'A') return 1;
    if([ 'K', 'Q', 'J', '10' ].includes(rank)) return 0;

    return parseInt(rank);
}

function getHandTotal(hand){
    var total = 0;

    hand.forEach(function(card){
        total += getCardValue(card);
    });

    return total % 10;
}

function drawCard(game){
    var card = game.deck[game.deck_index];
    game.deck_index += 1;

    return card;
}

function getServerSeedHash(server_seed){
    return crypto.createHash('sha256').update(server_seed).digest('hex');
}

/* --- Punto Banco third-card rules --- */

function playerDrawsThird(playerTotal){
    // Player stands on 6 or 7, draws on 0-5
    return playerTotal <= 5;
}

function bankerDrawsThird(bankerTotal, playerThirdCardValue){
    // If player did not draw, banker draws on 0-5
    if(playerThirdCardValue === null){
        return bankerTotal <= 5;
    }

    // Standard Punto Banco banker drawing rules
    if(bankerTotal <= 2) return true;
    if(bankerTotal === 3) return playerThirdCardValue !== 8;
    if(bankerTotal === 4) return playerThirdCardValue >= 2 && playerThirdCardValue <= 7;
    if(bankerTotal === 5) return playerThirdCardValue >= 4 && playerThirdCardValue <= 7;
    if(bankerTotal === 6) return playerThirdCardValue === 6 || playerThirdCardValue === 7;

    // bankerTotal === 7: stand
    return false;
}

function playRound(game){
    // Deal initial 4 cards: player, banker, player, banker
    game.player_hand.push(drawCard(game));
    game.banker_hand.push(drawCard(game));
    game.player_hand.push(drawCard(game));
    game.banker_hand.push(drawCard(game));

    var playerTotal = getHandTotal(game.player_hand);
    var bankerTotal = getHandTotal(game.banker_hand);

    // Natural: either side has 8 or 9 — no more cards
    if(playerTotal >= 8 || bankerTotal >= 8){
        return;
    }

    // Player third card
    var playerThirdCardValue = null;

    if(playerDrawsThird(playerTotal)){
        var playerThird = drawCard(game);
        game.player_hand.push(playerThird);
        playerThirdCardValue = getCardValue(playerThird);
    }

    // Banker third card
    bankerTotal = getHandTotal(game.banker_hand);

    if(bankerDrawsThird(bankerTotal, playerThirdCardValue)){
        game.banker_hand.push(drawCard(game));
    }
}

function evaluateResult(game){
    var playerTotal = getHandTotal(game.player_hand);
    var bankerTotal = getHandTotal(game.banker_hand);

    if(playerTotal > bankerTotal) return 'player';
    if(bankerTotal > playerTotal) return 'banker';

    return 'tie';
}

/* --- Payouts --- */

function getPayoutMultiplier(betType, result){
    if(result === 'tie'){
        if(betType === 'tie') return config.games.games.baccarat.payouts.tie;
        // Tie returns bet to player/banker bettors (push)
        return 1.0;
    }

    if(betType === 'tie') return 0;

    if(betType === result){
        if(betType === 'banker') return config.games.games.baccarat.payouts.banker;
        return config.games.games.baccarat.payouts.player;
    }

    return 0;
}

function getWinningAmount(amount, betType, result){
    var multiplier = getPayoutMultiplier(betType, result);

    if(multiplier > 1){
        multiplier = multiplier * (100 - config.games.house_edge.baccarat) / 100;
    }

    return getFormatAmount(amount * multiplier);
}

/* --- Client state builder --- */

function buildClientState(game, revealFair){
    var playerTotal = getHandTotal(game.player_hand);
    var bankerTotal = getHandTotal(game.banker_hand);

    return {
        id: game.id,
        active: true,
        amount: game.amount,
        bet_type: game.bet_type,
        player_hand: game.player_hand,
        banker_hand: game.banker_hand,
        player_total: playerTotal,
        banker_total: bankerTotal,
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

/* --- Finish game --- */

function finishGame(user, socket, game, result){
    var winning = getWinningAmount(game.amount, game.bet_type, result);

    pool.query('UPDATE `baccarat_bets` SET `amount` = ' + pool.escape(game.amount) + ', `winning` = ' + pool.escape(winning) + ', `result` = ' + pool.escape(result) + ', `player_hand` = ' + pool.escape(JSON.stringify(game.player_hand)) + ', `banker_hand` = ' + pool.escape(JSON.stringify(game.banker_hand)) + ', `deck_index` = ' + pool.escape(game.deck_index) + ', `ended` = 1 WHERE `id` = ' + pool.escape(game.id), function(err1){
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while finishing baccarat bet (1)'
            });

            return;
        }

        userService.finishOriginalBet(user.userid, game.amount, winning, winning, [], 'baccarat', {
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

            var resultLabel = result;
            if(result === game.bet_type) resultLabel = 'win';
            else if(result === 'tie' && game.bet_type !== 'tie') resultLabel = 'push';
            else if(result !== game.bet_type) resultLabel = 'loss';

            emitSocketToUser(socket, 'baccarat', 'result', {
                result: resultLabel,
                outcome: result,
                total: winning,
                profit: profit,
                game: buildClientState(game, true)
            });

            delete games[user.userid];

            userService.updateLevel(user.userid, newxp);
            userService.updateBalance(user.userid, 'main', newbalance);

            if(winning >= config.games.winning_to_chat){
                var send_message = user.name + ' won ' + getFormatAmountString(winning) + ' at baccarat!';
                chatService.writeSystemMessage(send_message, 'all', true, null);
            }

            loggerTrace('[BACCARAT] Result registered. ' + user.name + ' result: ' + resultLabel + ' winning $' + getFormatAmountString(winning));
        });
    });
}

/* ----- CLIENT USAGE ----- */
function placeBet(user, socket, amount, betType, cooldown){
    cooldown(true, true);

    if(games[user.userid] !== undefined) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'You\'ve already started a game!'
        });

        return cooldown(false, true);
    }

    // Validate bet type
    var validBetTypes = ['player', 'banker', 'tie'];
    if(!validBetTypes.includes(betType)){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'Invalid bet type. Choose player, banker, or tie.'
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

            if(amount < config.app.intervals.amounts['baccarat'].min || amount > config.app.intervals.amounts['baccarat'].max) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Invalid bet amount [' + getFormatAmountString(config.app.intervals.amounts['baccarat'].min) + '-' + getFormatAmountString(config.app.intervals.amounts['baccarat'].max) + ']'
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

                userService.registerOriginalBet(user.userid, amount, [], 'baccarat', function(err4, newbalance){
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
                        bet_type: betType,
                        player_hand: [],
                        banker_hand: [],
                        deck: shuffled,
                        deck_index: 0,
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

                    // Play the full baccarat round (deal + third-card rules)
                    playRound(game);

                    var result = evaluateResult(game);

                    pool.query('INSERT INTO `baccarat_bets` SET `userid` = ' + pool.escape(user.userid) + ', `name` = ' + pool.escape(user.name) + ', `avatar` = ' + pool.escape(user.avatar) + ', `xp` = ' + parseInt(user.xp) + ', `amount` = ' + pool.escape(game.amount) + ', `bet_type` = ' + pool.escape(game.bet_type) + ', `player_hand` = ' + pool.escape(JSON.stringify(game.player_hand)) + ', `banker_hand` = ' + pool.escape(JSON.stringify(game.banker_hand)) + ', `deck` = ' + pool.escape(JSON.stringify(game.deck)) + ', `deck_index` = ' + pool.escape(game.deck_index) + ', `server_seedid` = ' + pool.escape(fair.server_seedid) + ', `client_seedid` = ' + pool.escape(fair.client_seedid) + ', `nonce` = ' + pool.escape(fair.nonce) + ', `time` = ' + pool.escape(time()), function(err5, row5){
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

                            games[user.userid] = game;

                            userService.updateBalance(user.userid, 'main', newbalance);

                            // Baccarat is instant — finish right away
                            finishGame(user, socket, game, result);

                            loggerTrace('[BACCARAT] Bet registered. ' + user.name + ' bet $' + getFormatAmountString(amount) + ' on ' + betType);

                            cooldown(false, false);
                        });
                    });
                });
            });
        });
    });
}

function getUserState(userid){
    var game = games[userid];

    if(!game) return { active: false };

    return buildClientState(game, false);
}

module.exports = {
    games,
    loadGames,
    getUserState,
    placeBet
};
