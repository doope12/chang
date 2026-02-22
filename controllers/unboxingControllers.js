var { haveRankPermission } = require('@/utils/utils.js');

var config = require('@/config/config.js');

exports.unboxingLobby = async (req, res, next) => {
    if(!config.settings.games.games.original.unboxing.enable && !haveRankPermission('play_disabled', res.locals.user ? res.locals.user.rank : 0)) return next();

    res.render('unboxingLobby', {
        page: 'unboxing',
        name: config.app.pages['unboxing']
    });
};

exports.unboxingCase = async (req, res, next) => {
    if(!config.settings.games.games.original.unboxing.enable && !haveRankPermission('play_disabled', res.locals.user ? res.locals.user.rank : 0)) return next();

    res.render('unboxingCase', {
        page: 'unboxing',
        name: req.params.id.toLowerCase().split('_').map(a => a.charAt(0).toUpperCase() + a.slice(1)).join(' ')
    });
};