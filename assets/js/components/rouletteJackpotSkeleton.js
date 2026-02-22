function rouletteJackpotSkeleton(data) {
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
  , __lines = "<div class=\"roulette-jackpot flex column gap-4 justify-center items-center\" id=\"roulette_jackpot\">\r\n    <div class=\"flex row gap-2 justify-center items-center\" id=\"roulette_jackpot_greens\">\r\n        <% for(var i = 1; i <= 3; i++) { %>\r\n            <div class=\"skeleton skeleton-card item-box\"></div>\r\n        <% } %>\r\n    </div>\r\n\r\n    <div class=\"skeleton skeleton-card amount-box\"></div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"roulette-jackpot flex column gap-4 justify-center items-center\" id=\"roulette_jackpot\">\r\n    <div class=\"flex row gap-2 justify-center items-center\" id=\"roulette_jackpot_greens\">\r\n        ")
    ; __line = 3
    ;  for(var i = 1; i <= 3; i++) { 
    ; __append("\r\n            <div class=\"skeleton skeleton-card item-box\"></div>\r\n        ")
    ; __line = 5
    ;  } 
    ; __append("\r\n    </div>\r\n\r\n    <div class=\"skeleton skeleton-card amount-box\"></div>\r\n</div>")
    ; __line = 9
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}