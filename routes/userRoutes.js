var express = require('express');
var router = express.Router();

var userControllers = require('@/controllers/userControllers.js');

router.get('/private', userControllers.userPrivate);
router.get('/:userid', userControllers.userUnset);
router.get('/:userid/inventory', userControllers.userInventory);
router.get('/:userid/deposits', userControllers.userDeposits);
router.get('/:userid/withdrawals', userControllers.userWithdrawals);
router.get('/:userid/games', userControllers.userGamesUnset);
router.get('/:userid/games/roulette', userControllers.userGamesRoulette);
router.get('/:userid/games/dice', userControllers.userGamesDice);
router.get('/:userid/games/unboxing', userControllers.userGamesUnboxing);
router.get('/:userid/games/casebattle', userControllers.userGamesCasebattle);
router.get('/:userid/games/upgrader', userControllers.userGamesUpgrader);
router.get('/:userid/games/tower', userControllers.userGamesTower);
router.get('/:userid/games/minesweeper', userControllers.userGamesMinesweeper);
router.get('/:userid/games/plinko', userControllers.userGamesPlinko);
router.get('/:userid/games/blackjack', userControllers.userGamesBlackjack);
router.get('/:userid/transactions', userControllers.userTransactions);

module.exports = router;