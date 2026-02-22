var express = require('express');
var router = express.Router();

router.use('/', require('@/routes/homeRoutes.js'));
router.use('/roulette', require('@/routes/rouletteRoutes.js'));
router.use('/dice', require('@/routes/diceRoutes.js'));
router.use('/unboxing', require('@/routes/unboxingRoutes.js'));
router.use('/casebattle', require('@/routes/casebattleRoutes.js'));
router.use('/upgrader', require('@/routes/upgraderRoutes.js'));
router.use('/tower', require('@/routes/towerRoutes.js'));
router.use('/minesweeper', require('@/routes/minesweeperRoutes.js'));
router.use('/plinko', require('@/routes/plinkoRoutes.js'));
router.use('/blackjack', require('@/routes/blackjackRoutes.js'));
router.use('/baccarat', require('@/routes/baccaratRoutes.js'));

router.use('/deposit', require('@/routes/depositRoutes.js'));
router.use('/withdraw', require('@/routes/withdrawRoutes.js'));

router.use('/fair', require('@/routes/fairRoutes.js'));
router.use('/faq', require('@/routes/faqRoutes.js'));
router.use('/tos', require('@/routes/tosRoutes.js'));
router.use('/support', require('@/routes/supportRoutes.js'));
router.use('/leaderboard', require('@/routes/leaderboardRoutes.js'));
router.use('/rewards', require('@/routes/rewardsRoutes.js'));
router.use('/affiliates', require('@/routes/affiliatesRoutes.js'));
router.use('/account', require('@/routes/accountRoutes.js'));

router.use('/user', require('@/routes/userRoutes.js'));

router.use('/admin', require('@/routes/adminRoutes.js'));

module.exports = router;