function homeGame(data) {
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
  , __lines = "<div class=\"item transition-5 <% if(!enable){ %>disabled<% } %>\">\r\n    <% if(enable){ %>\r\n        <div class=\"info bg-secondary bg-opacity-50 transition-2\">\r\n            <div class=\"rtp font-7 text-bold\"><%= rtp %>% RTP</div>\r\n\r\n            <div class=\"start flex column gap-2 items-center\">\r\n                <a href=\"/<%= game %>\"><div class=\"play flex column items-center justify-center transition-5\"><i class=\"fa fa-play\" aria-hidden=\"true\"></i></div></a>\r\n            </div>\r\n\r\n            <div class=\"name font-8 text-center text-bold ellipsis\"><%= name %></div>\r\n        </div>\r\n    <% } else { %>\r\n        <div class=\"info bg-secondary bg-opacity-50 transition-2\">\r\n            <div class=\"description font-7 text-center text-bold\">This game is temporary disabled!</div>\r\n        </div>\r\n    <% } %>\r\n\r\n    <div class=\"name font-8 text-bold transition-5\"><%= name %></div>\r\n    <div class=\"description font-6 text-bold transition-5\"><%= description %></div>\r\n\r\n    <div class=\"image transition-5\"><img src=\"<%= image %>\"></div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item transition-5 ")
    ;  if(!enable){ 
    ; __append("disabled")
    ;  } 
    ; __append("\">\r\n    ")
    ; __line = 2
    ;  if(enable){ 
    ; __append("\r\n        <div class=\"info bg-secondary bg-opacity-50 transition-2\">\r\n            <div class=\"rtp font-7 text-bold\">")
    ; __line = 4
    ; __append(escapeFn( rtp ))
    ; __append("% RTP</div>\r\n\r\n            <div class=\"start flex column gap-2 items-center\">\r\n                <a href=\"/")
    ; __line = 7
    ; __append(escapeFn( game ))
    ; __append("\"><div class=\"play flex column items-center justify-center transition-5\"><i class=\"fa fa-play\" aria-hidden=\"true\"></i></div></a>\r\n            </div>\r\n\r\n            <div class=\"name font-8 text-center text-bold ellipsis\">")
    ; __line = 10
    ; __append(escapeFn( name ))
    ; __append("</div>\r\n        </div>\r\n    ")
    ; __line = 12
    ;  } else { 
    ; __append("\r\n        <div class=\"info bg-secondary bg-opacity-50 transition-2\">\r\n            <div class=\"description font-7 text-center text-bold\">This game is temporary disabled!</div>\r\n        </div>\r\n    ")
    ; __line = 16
    ;  } 
    ; __append("\r\n\r\n    <div class=\"name font-8 text-bold transition-5\">")
    ; __line = 18
    ; __append(escapeFn( name ))
    ; __append("</div>\r\n    <div class=\"description font-6 text-bold transition-5\">")
    ; __line = 19
    ; __append(escapeFn( description ))
    ; __append("</div>\r\n\r\n    <div class=\"image transition-5\"><img src=\"")
    ; __line = 21
    ; __append(escapeFn( image ))
    ; __append("\"></div>\r\n</div>")
    ; __line = 22
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}