function rouletteCase(data) {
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
  , __lines = "<div class=\"roulette-case flex row items-center rounded-1 relative\" id=\"roulette_case\">\r\n    <div class=\"group-reel flex\" id=\"roulette_spinner\">\r\n        <% for(var i = 0; i <= 7; i++) { %>\r\n            <div class=\"flex row items-center\">\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red bait flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item green flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black bait flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n            </div>\r\n        <% } %>\r\n    </div>\r\n\r\n    <div class=\"shadow horizontally shadow-left\"></div>\r\n    <div class=\"shadow horizontally shadow-right\"></div>\r\n\r\n    <div class=\"absolute top-0 bottom-0 left-0 right-0 flex justify-center\">\r\n        <div class=\"pointer\"></div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"roulette-case flex row items-center rounded-1 relative\" id=\"roulette_case\">\r\n    <div class=\"group-reel flex\" id=\"roulette_spinner\">\r\n        ")
    ; __line = 3
    ;  for(var i = 0; i <= 7; i++) { 
    ; __append("\r\n            <div class=\"flex row items-center\">\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red bait flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item green flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black bait flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item red flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n                <div class=\"reel-item black flex justify-center items-center transition-2\"><div class=\"reel-content shadow-2 flex justify-center items-center\"></div></div>\r\n            </div>\r\n        ")
    ; __line = 21
    ;  } 
    ; __append("\r\n    </div>\r\n\r\n    <div class=\"shadow horizontally shadow-left\"></div>\r\n    <div class=\"shadow horizontally shadow-right\"></div>\r\n\r\n    <div class=\"absolute top-0 bottom-0 left-0 right-0 flex justify-center\">\r\n        <div class=\"pointer\"></div>\r\n    </div>\r\n</div>")
    ; __line = 30
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}