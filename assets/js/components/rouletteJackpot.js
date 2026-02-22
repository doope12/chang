function rouletteJackpot(data) {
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
  , __lines = "<div class=\"roulette-jackpot flex column gap-4 justify-center items-center\" id=\"roulette_jackpot\">\r\n    <div class=\"flex row gap-2 justify-center items-center\" id=\"roulette_jackpot_greens\">\r\n        <% for(var i = 1; i <= 3; i++) { %>\r\n            <div class=\"item shadow-2 flex items-center justify-center <% if(greens >= i) { %>active<% } %>\" data-green=\"<%= i %>\"></div>\r\n        <% } %>\r\n    </div>\r\n\r\n    <div class=\"roulette-jackpot-info flex row items-center justify-center gap-1\">\r\n        <div class=\"coin main\"></div>\r\n        <span class=\"amount\" id=\"roulette_jackpot_total\"><%= amount %></span>\r\n\r\n        <div class=\"text-muted-foreground font-10 pointer\" id=\"roulette_jackpot_history\"><i class=\"fa fa-info-circle\" aria-hidden=\"true\"></i></div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"roulette-jackpot flex column gap-4 justify-center items-center\" id=\"roulette_jackpot\">\r\n    <div class=\"flex row gap-2 justify-center items-center\" id=\"roulette_jackpot_greens\">\r\n        ")
    ; __line = 3
    ;  for(var i = 1; i <= 3; i++) { 
    ; __append("\r\n            <div class=\"item shadow-2 flex items-center justify-center ")
    ; __line = 4
    ;  if(greens >= i) { 
    ; __append("active")
    ;  } 
    ; __append("\" data-green=\"")
    ; __append(escapeFn( i ))
    ; __append("\"></div>\r\n        ")
    ; __line = 5
    ;  } 
    ; __append("\r\n    </div>\r\n\r\n    <div class=\"roulette-jackpot-info flex row items-center justify-center gap-1\">\r\n        <div class=\"coin main\"></div>\r\n        <span class=\"amount\" id=\"roulette_jackpot_total\">")
    ; __line = 10
    ; __append(escapeFn( amount ))
    ; __append("</span>\r\n\r\n        <div class=\"text-muted-foreground font-10 pointer\" id=\"roulette_jackpot_history\"><i class=\"fa fa-info-circle\" aria-hidden=\"true\"></i></div>\r\n    </div>\r\n</div>")
    ; __line = 14
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}