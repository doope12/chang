function rouletteBet(data) {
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
  , __lines = "<div class=\"roulette-betitem bg-secondary bg-opacity-50 flex items-center justify-between p-2 rounded-1\" data-id=\"<%= id %>\" data-amount=\"<%= amount %>\">\r\n    <div class=\"flex items-center gap-1\">\r\n        <% with ({ user, size: 'small', classes: [], features: [] }) { %><div class=\"avatar-field rounded-full <%= classes.join(' ') %> <%= [ 'tier-steel', 'tier-bronze', 'tier-silver', 'tier-gold', 'tier-diamond' ][Math.floor(user.level / 25)] %> relative\">\r\n    <img class=\"avatar icon-<%= size %> rounded-full\" src=\"<%= user.avatar %>\">\r\n    <div class=\"level sup-<%= size %>-left flex justify-center items-center b-d2 rounded-full\"><%= user.level %></div>\r\n\r\n    <% features.forEach(function(item){ %>\r\n        <%- item %>\r\n    <% }); %>\r\n</div><% } %>\r\n\r\n        <div class=\"text-left width-full ellipsis\"><%= user.name %></div>\r\n    </div>\r\n\r\n    <div class=\"flex row items-center justify-center gap-1\">\r\n        <div class=\"coin main\"></div>\r\n        <span><%= amount %></span>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"roulette-betitem bg-secondary bg-opacity-50 flex items-center justify-between p-2 rounded-1\" data-id=\"")
    ; __append(escapeFn( id ))
    ; __append("\" data-amount=\"")
    ; __append(escapeFn( amount ))
    ; __append("\">\r\n    <div class=\"flex items-center gap-1\">\r\n        ")
    ; __line = 3
    ;  with ({ user, size: 'small', classes: [], features: [] }) { 
    ; __append("<div class=\"avatar-field rounded-full ")
    ; __append(escapeFn( classes.join(' ') ))
    ; __append(" ")
    ; __append(escapeFn( [ 'tier-steel', 'tier-bronze', 'tier-silver', 'tier-gold', 'tier-diamond' ][Math.floor(user.level / 25)] ))
    ; __append(" relative\">\r\n    <img class=\"avatar icon-")
    ; __line = 4
    ; __append(escapeFn( size ))
    ; __append(" rounded-full\" src=\"")
    ; __append(escapeFn( user.avatar ))
    ; __append("\">\r\n    <div class=\"level sup-")
    ; __line = 5
    ; __append(escapeFn( size ))
    ; __append("-left flex justify-center items-center b-d2 rounded-full\">")
    ; __append(escapeFn( user.level ))
    ; __append("</div>\r\n\r\n    ")
    ; __line = 7
    ;  features.forEach(function(item){ 
    ; __append("\r\n        ")
    ; __line = 8
    ; __append( item )
    ; __append("\r\n    ")
    ; __line = 9
    ;  }); 
    ; __append("\r\n</div>")
    ; __line = 10
    ;  } 
    ; __append("\r\n\r\n        <div class=\"text-left width-full ellipsis\">")
    ; __line = 12
    ; __append(escapeFn( user.name ))
    ; __append("</div>\r\n    </div>\r\n\r\n    <div class=\"flex row items-center justify-center gap-1\">\r\n        <div class=\"coin main\"></div>\r\n        <span>")
    ; __line = 17
    ; __append(escapeFn( amount ))
    ; __append("</span>\r\n    </div>\r\n</div>")
    ; __line = 19
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}