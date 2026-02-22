var { haveRankPermission } = require('@/utils/utils.js');

var configPath = require.resolve('@/config/config.js');

var globals = async (req, res, next) => {
    delete require.cache[configPath];
    var config = require(configPath);
    res.locals.app = {
        paths: req.path.slice(1).split('/').filter((a, i) => a.length > 0 || i == 0),

        name: config.app.name,
		abbreviation: config.app.abbreviation,
		url: config.app.url,
        port: config.app.port,
        secure: config.app.secure,
        keywords: config.app.keywords,
        autor: config.app.autor,
        description: config.app.description,
        themecolor: config.app.themecolor,
        links: {
            steam_group: config.app.social.steam_group,
            twitter_page: config.app.social.twitter_page
        },

        recaptcha: {
            public_key: config.app.recaptcha.public_key
        }
    };

    res.locals.account = {
        permissions: Object.keys(config.app.permissions).reduce((acc, cur) => ({ ...acc, [cur]: haveRankPermission(cur, res.locals.user ? res.locals.user.rank : 0) }), {})
    };

    res.locals.settings = {
        allowed: config.settings.allowed,
        games: {
            original: Object.keys(config.settings.games.games.original).map(a => ({
                game: a,
                enable: config.settings.games.games.original[a].enable,
                name: config.settings.games.games.original[a].name,
                description: config.settings.games.games.original[a].description,
                rtp: config.games.house_edge[a] === undefined ? 'N/A' : 100 - config.games.house_edge[a]
            }))
        }
    };

    next();
};

module.exports = globals;