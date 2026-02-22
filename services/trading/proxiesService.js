var fs = require('fs');
var request = require('request');

var { time } = require('@/utils/formatDate.js');
var { loggerError } = require('@/lib/logger.js');
var { isJsonString } = require('@/utils/utils.js');

var config = require('@/config/config.js');
var cache = require('@/cache.json');

function requestProxy(options, attempts, callback) {
    request({
        url: 'https://proxy.webshare.io/api/v2/proxy/list/?mode=direct&page=1&page_size=100',
        headers: {
            'Authorization': 'Token ' + config.trading.proxies.apikey.key,
        }
    }, function(err1, response1, body1) {
        if(err1) {
            loggerError(err1);

            return callback(new Error('An error occurred while requesting proxy (1)'));
        }

        if(!response1 || response1.statusCode != 200) return callback(new Error('An error occurred while requesting proxy (2)'));
		if(!isJsonString(body1)) return callback(new Error('An error occurred while requesting proxy (3)'));

        var body = JSON.parse(body1);
        var list = body.results.filter(a => a.valid);

        if(list.length <= 0) return callback(new Error('No active proxies!'));

        var local = list.slice().reduce((acc, cur) => ({ ...acc, [cur.proxy_address + ':' + cur.port]: {
            requests: 0,
            failures: 0,
            time: 0
        } }), {});

        var global = { ...local, ...Object.fromEntries(Object.entries(cache.proxies).filter(([key]) => local[key] !== undefined)) };

        var sorted = list.sort((a, b) => global[a.proxy_address + ':' + a.port].time - global[b.proxy_address + ':' + b.port].time || global[a.proxy_address + ':' + a.port].requests - global[b.proxy_address + ':' + b.port].requests)[0];

        var proxy = 'http://' + sorted.username + ':' + sorted.password + '@' + sorted.proxy_address + ':' + sorted.port;

        request({
            headers: options.headers,
            url: options.url,
            qs: options.params,
            proxy: proxy
        }, function(err2, response2, body2) {
            if(err2) {
                loggerError(err2);

                return callback(new Error('An error occurred while requesting proxy (4)'));
            }

            global[sorted.proxy_address + ':' + sorted.port].requests++;
            if(response2.statusCode != 200) global[sorted.proxy_address + ':' + sorted.port].failures++;

            global[sorted.proxy_address + ':' + sorted.port].time = time();

            cache.proxies = global;

            fs.writeFile('./cache.json', JSON.stringify(cache, null, 4), function(err2) {
                if(err2) {
                    cache.proxies = require('@/cache.json').proxies;

                    loggerError(err2);

                    return callback(new Error('An error occurred while requesting proxy (5)'));
                }

                if(response2.statusCode != 200 && attempts < config.trading.proxies.attempts - 1) return requestProxy(options, attempts + 1, callback);

                callback(null, response2, body2);
            });
        });
    });
}

module.exports = {
	requestProxy
};