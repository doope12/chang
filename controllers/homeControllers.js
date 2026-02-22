var { roundedToFixed } = require('@/utils/formatAmount.js');

var config = require('@/config/config.js');

exports.home = async (req, res) => {
    res.render('home', {
        page: 'home',
        name: config.app.pages['home'],
        response: {
            home: {
                affiliates: {
                    commissions: Object.keys(config.app.affiliates.commissions).reduce((acc, cur) => ({ ...acc, [cur]: roundedToFixed(config.app.affiliates.commissions[cur] * config.app.affiliates.requirements.length, 2).toFixed(2) }), {})
                }
            }
        }
    });
};