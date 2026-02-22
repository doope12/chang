function paymentSkinView(data) {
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
  , __lines = "<div class=\"item unselectable flex column\">\r\n    <div class=\"listing-slot <%= quality %> rounded-0\">\r\n        <% if(exterior != null){ %><div class=\"item-quality text-left\"><%= exterior %></div><% } %>\r\n\r\n        <div class=\"item-image-content flex items-center justify-center p-2\">\r\n            <img class=\"item-image transition-5\" src=\"<%= image %>\">\r\n        </div>\r\n\r\n        <% if(stickers.length > 0){ %>\r\n            <div class=\"item-stickers-content flex justify-end\">\r\n                <div class=\"item-stickers flex\">\r\n                    <% stickers.forEach(function(sticker){ %>\r\n                        <div class=\"item-sticker flex justify-start\" title=\"<%= sticker.name %>\">\r\n                            <img src=\"<%= sticker.image %>\">\r\n                        </div>\r\n                    <% }); %>\r\n                </div>\r\n            </div>\r\n        <% } %>\r\n\r\n        <div class=\"item-name-content text-left\">\r\n            <% if(title != null){ %>\r\n                <% if(subtitle != null){ %>\r\n                    <div class=\"item-brand ellipsis\"><%= title %></div>\r\n                    <div class=\"item-name ellipsis\"><%= subtitle %></div>\r\n                <% } else { %>\r\n                    <div class=\"item-name ellipsis\"><%= title %></div>\r\n                <% } %>\r\n            <% } %>\r\n        </div>\r\n\r\n        <% if(wear != null){ %>\r\n            <div class=\"item-wear-bar flex column justify-end\">\r\n                <% var left = 'style=\"left: ' + wear * 100 + '%;\"'; %>\r\n\r\n                <div class=\"wear-bar-pointer flex justify-center width-0\" <%- left %>></div>\r\n                <div class=\"wear-bar-content rounded-1\">\r\n                    <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-wear text-right\">~<%= wear %></div>\r\n        <% } %>\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span><%= price %></span>\r\n\r\n            <% if(offset > 0){ %>\r\n                <span class=\"text-danger font-6\">(+<%= offset %>%)</span>\r\n            <% } else if(offset < 0) { %>\r\n                <span class=\"text-success font-6\">(-<%= -offset %>%)</span>\r\n            <% } %>\r\n        </div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item unselectable flex column\">\r\n    <div class=\"listing-slot ")
    ; __line = 2
    ; __append(escapeFn( quality ))
    ; __append(" rounded-0\">\r\n        ")
    ; __line = 3
    ;  if(exterior != null){ 
    ; __append("<div class=\"item-quality text-left\">")
    ; __append(escapeFn( exterior ))
    ; __append("</div>")
    ;  } 
    ; __append("\r\n\r\n        <div class=\"item-image-content flex items-center justify-center p-2\">\r\n            <img class=\"item-image transition-5\" src=\"")
    ; __line = 6
    ; __append(escapeFn( image ))
    ; __append("\">\r\n        </div>\r\n\r\n        ")
    ; __line = 9
    ;  if(stickers.length > 0){ 
    ; __append("\r\n            <div class=\"item-stickers-content flex justify-end\">\r\n                <div class=\"item-stickers flex\">\r\n                    ")
    ; __line = 12
    ;  stickers.forEach(function(sticker){ 
    ; __append("\r\n                        <div class=\"item-sticker flex justify-start\" title=\"")
    ; __line = 13
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                            <img src=\"")
    ; __line = 14
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                        </div>\r\n                    ")
    ; __line = 16
    ;  }); 
    ; __append("\r\n                </div>\r\n            </div>\r\n        ")
    ; __line = 19
    ;  } 
    ; __append("\r\n\r\n        <div class=\"item-name-content text-left\">\r\n            ")
    ; __line = 22
    ;  if(title != null){ 
    ; __append("\r\n                ")
    ; __line = 23
    ;  if(subtitle != null){ 
    ; __append("\r\n                    <div class=\"item-brand ellipsis\">")
    ; __line = 24
    ; __append(escapeFn( title ))
    ; __append("</div>\r\n                    <div class=\"item-name ellipsis\">")
    ; __line = 25
    ; __append(escapeFn( subtitle ))
    ; __append("</div>\r\n                ")
    ; __line = 26
    ;  } else { 
    ; __append("\r\n                    <div class=\"item-name ellipsis\">")
    ; __line = 27
    ; __append(escapeFn( title ))
    ; __append("</div>\r\n                ")
    ; __line = 28
    ;  } 
    ; __append("\r\n            ")
    ; __line = 29
    ;  } 
    ; __append("\r\n        </div>\r\n\r\n        ")
    ; __line = 32
    ;  if(wear != null){ 
    ; __append("\r\n            <div class=\"item-wear-bar flex column justify-end\">\r\n                ")
    ; __line = 34
    ;  var left = 'style="left: ' + wear * 100 + '%;"'; 
    ; __append("\r\n\r\n                <div class=\"wear-bar-pointer flex justify-center width-0\" ")
    ; __line = 36
    ; __append( left )
    ; __append("></div>\r\n                <div class=\"wear-bar-content rounded-1\">\r\n                    <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                    <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-wear text-right\">~")
    ; __line = 46
    ; __append(escapeFn( wear ))
    ; __append("</div>\r\n        ")
    ; __line = 47
    ;  } 
    ; __append("\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span>")
    ; __line = 51
    ; __append(escapeFn( price ))
    ; __append("</span>\r\n\r\n            ")
    ; __line = 53
    ;  if(offset > 0){ 
    ; __append("\r\n                <span class=\"text-danger font-6\">(+")
    ; __line = 54
    ; __append(escapeFn( offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 55
    ;  } else if(offset < 0) { 
    ; __append("\r\n                <span class=\"text-success font-6\">(-")
    ; __line = 56
    ; __append(escapeFn( -offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 57
    ;  } 
    ; __append("\r\n        </div>\r\n    </div>\r\n</div>")
    ; __line = 60
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}