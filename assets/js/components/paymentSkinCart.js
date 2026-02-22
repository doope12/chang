function paymentSkinCart(data) {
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
  , __lines = "<div class=\"item-selected-content <%= quality %> p-2 flex gap-1 items-center justify-between rounded-0\"  data-id=\"<%= id %>\" data-price=\"<%= price %>\">\r\n    <div class=\"flex ellipsis gap-2\">\r\n        <img class=\"icon-large\" src=\"<%= image %>\">\r\n        <div class=\"ellipsis text-left\">\r\n            <div class=\"mb-2\">\r\n                <div class=\"ellipsis font-6 text-bold\">\r\n                    <% if(title != null){ %><%= title %><% } %>\r\n                    <% if(subtitle != null){ %><%= ' | ' + subtitle %><% } %>\r\n                </div>\r\n\r\n                <% if(exterior != null){ %><div class=\"ellipsis font-5 text-muted-foreground\"><%= exterior %></div><% } %>\r\n            </div>\r\n\r\n            <div class=\"font-7\">\r\n                <div class=\"flex row items-center justify-left gap-1\">\r\n                    <div class=\"coin main\"></div>\r\n                    <span class=\"casebattle-total\"><%= price %></span>\r\n                </div>\r\n            </div>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"pointer\" id=\"remove_item\" data-id=\"<%= id %>\">\r\n        <i class=\"fa fa-times\" aria-hidden=\"true\"></i>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item-selected-content ")
    ; __append(escapeFn( quality ))
    ; __append(" p-2 flex gap-1 items-center justify-between rounded-0\"  data-id=\"")
    ; __append(escapeFn( id ))
    ; __append("\" data-price=\"")
    ; __append(escapeFn( price ))
    ; __append("\">\r\n    <div class=\"flex ellipsis gap-2\">\r\n        <img class=\"icon-large\" src=\"")
    ; __line = 3
    ; __append(escapeFn( image ))
    ; __append("\">\r\n        <div class=\"ellipsis text-left\">\r\n            <div class=\"mb-2\">\r\n                <div class=\"ellipsis font-6 text-bold\">\r\n                    ")
    ; __line = 7
    ;  if(title != null){ 
    ; __append(escapeFn( title ))
    ;  } 
    ; __append("\r\n                    ")
    ; __line = 8
    ;  if(subtitle != null){ 
    ; __append(escapeFn( ' | ' + subtitle ))
    ;  } 
    ; __append("\r\n                </div>\r\n\r\n                ")
    ; __line = 11
    ;  if(exterior != null){ 
    ; __append("<div class=\"ellipsis font-5 text-muted-foreground\">")
    ; __append(escapeFn( exterior ))
    ; __append("</div>")
    ;  } 
    ; __append("\r\n            </div>\r\n\r\n            <div class=\"font-7\">\r\n                <div class=\"flex row items-center justify-left gap-1\">\r\n                    <div class=\"coin main\"></div>\r\n                    <span class=\"casebattle-total\">")
    ; __line = 17
    ; __append(escapeFn( price ))
    ; __append("</span>\r\n                </div>\r\n            </div>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"pointer\" id=\"remove_item\" data-id=\"")
    ; __line = 23
    ; __append(escapeFn( id ))
    ; __append("\">\r\n        <i class=\"fa fa-times\" aria-hidden=\"true\"></i>\r\n    </div>\r\n</div>")
    ; __line = 26
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}