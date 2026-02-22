function chatRain(data) {
    function anonymous(locals, escapeFn, include, rethrow
) {
rethrow = rethrow || function rethrow(err, str, flnm, lineno, esc) {
  var lines = str.split('\n');
  var start = Math.max(lineno - 3, 0);
  var end = Math.min(lines.length, lineno + 3);
  var filename = esc(flnm);
  // Error context
  var context = lines.slice(start, end).map(function (line, i){
    var curr = i + start + 1;
    return (curr == lineno ? ' >> ' : '    ')
      + curr
      + '| '
      + line;
  }).join('\n');

  // Alter exception message
  err.path = filename;
  err.message = (filename || 'ejs') + ':'
    + lineno + '\n'
    + context + '\n\n'
    + err.message;

  throw err;
};
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
var __line = 1
  , __lines = "<div class=\"chat-rain waiting rounded-1\" id=\"chat_rain\">\r\n    <div class=\"waiting flex row gap-2 items-center justify-between\">\r\n        <div class=\"border\"></div>\r\n\r\n        <div class=\"flex column gap-2 justify-between\">\r\n            <div class=\"title\">Live Rain</div>\r\n            <div class=\"description\" id=\"chat_rain_timer\"><span id=\"chat_rain_last\">0 minutes ago</span></div>\r\n            <div class=\"description hidden\" id=\"chat_rain_first\">This is the first rain</div>\r\n        </div>\r\n\r\n        <div class=\"flex row items-center gap-2 bg-secondary rounded-1 p-2\">\r\n            <div class=\"info flex row items-center justify-center gap-1\">\r\n                <div class=\"coin main\"></div>\r\n                <span class=\"amount\">0.00</span>\r\n            </div>\r\n\r\n            <button type=\"button\" class=\"button button-success shadow-2 flex items-center justify-center\" data-modal=\"show\" data-id=\"#modal_tip_rain\">\r\n                <img src=\"/img/medal.png\">\r\n            </button>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"started flex column gap-2 items-center\">\r\n        <div class=\"border\"></div>\r\n\r\n        <div class=\"info flex row items-center justify-center gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span class=\"amount\">0.00</span>\r\n        </div>\r\n\r\n        <div class=\"flex column items-center gap-1\">\r\n            <div class=\"title\">It's about to Rain!</div>\r\n            <div class=\"description\">Complete the captcha to join the rain!</div>\r\n        </div>\r\n\r\n        <div class=\"flex row justify-center gap-1\">\r\n            <button type=\"button\" class=\"button button-primary shadow-2\" id=\"chat_rain_join\">Join</button>\r\n            <button type=\"button\" class=\"button button-primary shadow-2 disabled\" id=\"chat_rain_joined\">Joined</button>\r\n\r\n            <button type=\"button\" class=\"button button-danger shadow-2 flex items-center justify-center\" data-modal=\"show\" data-id=\"#modal_tip_rain\">\r\n                <img src=\"/img/medal.png\">\r\n            </button>\r\n        </div>\r\n\r\n        <div class=\"progress\">\r\n            <div class=\"bar\" id=\"chat_rain_progress\"></div>\r\n        </div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"chat-rain waiting rounded-1\" id=\"chat_rain\">\r\n    <div class=\"waiting flex row gap-2 items-center justify-between\">\r\n        <div class=\"border\"></div>\r\n\r\n        <div class=\"flex column gap-2 justify-between\">\r\n            <div class=\"title\">Live Rain</div>\r\n            <div class=\"description\" id=\"chat_rain_timer\"><span id=\"chat_rain_last\">0 minutes ago</span></div>\r\n            <div class=\"description hidden\" id=\"chat_rain_first\">This is the first rain</div>\r\n        </div>\r\n\r\n        <div class=\"flex row items-center gap-2 bg-secondary rounded-1 p-2\">\r\n            <div class=\"info flex row items-center justify-center gap-1\">\r\n                <div class=\"coin main\"></div>\r\n                <span class=\"amount\">0.00</span>\r\n            </div>\r\n\r\n            <button type=\"button\" class=\"button button-success shadow-2 flex items-center justify-center\" data-modal=\"show\" data-id=\"#modal_tip_rain\">\r\n                <img src=\"/img/medal.png\">\r\n            </button>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"started flex column gap-2 items-center\">\r\n        <div class=\"border\"></div>\r\n\r\n        <div class=\"info flex row items-center justify-center gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span class=\"amount\">0.00</span>\r\n        </div>\r\n\r\n        <div class=\"flex column items-center gap-1\">\r\n            <div class=\"title\">It's about to Rain!</div>\r\n            <div class=\"description\">Complete the captcha to join the rain!</div>\r\n        </div>\r\n\r\n        <div class=\"flex row justify-center gap-1\">\r\n            <button type=\"button\" class=\"button button-primary shadow-2\" id=\"chat_rain_join\">Join</button>\r\n            <button type=\"button\" class=\"button button-primary shadow-2 disabled\" id=\"chat_rain_joined\">Joined</button>\r\n\r\n            <button type=\"button\" class=\"button button-danger shadow-2 flex items-center justify-center\" data-modal=\"show\" data-id=\"#modal_tip_rain\">\r\n                <img src=\"/img/medal.png\">\r\n            </button>\r\n        </div>\r\n\r\n        <div class=\"progress\">\r\n            <div class=\"bar\" id=\"chat_rain_progress\"></div>\r\n        </div>\r\n    </div>\r\n</div>")
    ; __line = 49
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}