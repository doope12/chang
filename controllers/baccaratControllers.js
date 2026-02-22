var config = require('@/config/config.js');

function getBaccarat(req, res) {
    if(!config.settings.games.games.original['baccarat'] || !config.settings.games.games.original['baccarat'].enable){
        return res.redirect('/');
    }

    res.render('baccarat', {
        page: 'baccarat',
        name: config.app.pages['baccarat']
    });
}

module.exports = {
    getBaccarat
};
