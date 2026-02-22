function paymentSkinWithdraw(data) {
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
  , __lines = "<div class=\"item flex column justify-between gap-2 rounded-0 <%= quality %> <% if(!accepted || tradelocked != null){ %>disabled<% } %>\" data-id=\"<%= id %>\" data-accepted=\"<%= (!accepted || tradelocked != null ? 0 : 1) %>\" data-name=\"<%= fullname %>\" data-price=\"<%= price %>\" data-items=\"<%= JSON.stringify([{ id, hashname, fullname, title, subtitle, exterior, image, price, offset, quality, stickers, charms, wear }]) %>\" data-bot=\"<%= bot %>\">\r\n    <div class=\"selected flex justify-center items-center font-8\"><i class=\"fa fa-check\" aria-hidden=\"true\"></i></div>\r\n\r\n    <div class=\"image flex row justify-center items-center relative\">\r\n        <img class=\"transition-5\" src=\"<%= image %>\">\r\n\r\n        <% if(stickers.length > 0){ %>\r\n            <div class=\"stickers flex wrap column justify-end\">\r\n                <% stickers.forEach(function(sticker){ %>\r\n                    <div class=\"sticker flex justify-center items-center\" title=\"<%= sticker.name %>\">\r\n                        <img src=\"<%= sticker.image %>\">\r\n                    </div>\r\n                <% }); %>\r\n            </div>\r\n        <% } %>\r\n\r\n        <% if(charms.length > 0){ %>\r\n            <div class=\"charms flex wrap column justify-end\">\r\n                <% charms.forEach(function(charm){ %>\r\n                    <div class=\"charm flex justify-center items-center\" title=\"<%= charm.name %>\">\r\n                        <img src=\"<%= charm.image %>\">\r\n                    </div>\r\n                <% }); %>\r\n            </div>\r\n        <% } %>\r\n    </div>\r\n\r\n    <div class=\"flex column gap-2\">\r\n        <div class=\"flex row gap-2 items-end justify-between\">\r\n            <% if(title != null){ %>\r\n                <% if(subtitle != null){ %>\r\n                    <div class=\"name flex column justify-between gap-1 overflow-h\">\r\n                        <div class=\"text-bold text-muted-foreground font-5 ellipsis\"><%= title %></div>\r\n                        <div class=\"text-bold font-7 ellipsis\"><%= subtitle %></div>\r\n                    </div>\r\n                <% } else { %>\r\n                    <div class=\"name flex column justify-end overflow-h\">\r\n                        <div class=\"text-bold font-7 ellipsis\"><%= title %></div>\r\n                    </div>\r\n                <% } %>\r\n            <% } %>\r\n\r\n            <% if(tradelocked != null){ %>\r\n                <% if(tradelocked != null){ %>\r\n                    <div class=\"info font-4 bg-danger bg-opacity-50 border-danger border-1 rounded-0 p-1 flex row items-center gap-1\">\r\n                        <i class=\"fa fa-lock\" aria-hidden=\"true\"></i>\r\n                        <span><%= Math.floor((tradelocked - time()) / (24 * 60 * 60)) %>D <%= Math.floor(((tradelocked - time()) % (24 * 60 * 60)) / (60 * 60)) %>H</span>\r\n                    </div>\r\n                <% } else { %>\r\n                    <div class=\"info font-4 bg-success bg-opacity-50 border-danger border-1 rounded-0 p-1 flex row items-center gap-1\">\r\n                        <i class=\"fa fa-lock\" aria-hidden=\"true\"></i>\r\n                        <span>Instant</span>\r\n                    </div>\r\n                <% } %>\r\n            <% } %>\r\n        </div>\r\n\r\n        <div class=\"flex row items-center justify-between gap-2\">\r\n            <div class=\"price flex row items-center gap-1\">\r\n                <div class=\"coin main\"></div>\r\n                <span class=\"text-bold font-7\"><%= price %></span>\r\n            </div>\r\n\r\n            <% if(offset > 0){ %>\r\n                <span class=\"text-muted-foreground font-5\">+<%= offset %>%</span>\r\n            <% } else if(offset < 0) { %>\r\n                <span class=\"text-muted-foreground font-5\">-<%= -offset %>%</span>\r\n            <% } %>\r\n        </div>\r\n\r\n        <% if(wear != null){ %>\r\n            <div class=\"wear flex column justify-between gap-2\">\r\n                <div class=\"flex row relative\">\r\n                    <% var left = 'style=\"left: ' + wear * 100 + '%;\"'; %>\r\n\r\n                    <div class=\"pointer flex justify-center width-0\" <%- left %>></div>\r\n\r\n                    <div class=\"line fn\"></div>\r\n                    <div class=\"line mw\"></div>\r\n                    <div class=\"line ft\"></div>\r\n                    <div class=\"line ww\"></div>\r\n                    <div class=\"line bs\"></div>\r\n                </div>\r\n\r\n                <% if(exterior != null){ %>\r\n                    <div class=\"text-bold font-6 <%= { 'Battle-Scarred': 'bs', 'Well-Worn': 'ww', 'Field-Tested': 'ft', 'Minimal Wear': 'mw', 'Factory New': 'fn' }[exterior] %>\"><%= { 'Battle-Scarred': 'BS', 'Well-Worn': 'WW', 'Field-Tested': 'FT', 'Minimal Wear': 'MW', 'Factory New': 'FN' }[exterior] %> - <%= wear %></div>\r\n                <% } else { %>\r\n                    <div class=\"text-bold font-6\"><%= wear %></div>\r\n                <% } %>\r\n            </div>\r\n        <% } else { %>\r\n            <div class=\"wear flex row items-end relative\"></div>\r\n        <% } %>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item flex column justify-between gap-2 rounded-0 ")
    ; __append(escapeFn( quality ))
    ; __append(" ")
    ;  if(!accepted || tradelocked != null){ 
    ; __append("disabled")
    ;  } 
    ; __append("\" data-id=\"")
    ; __append(escapeFn( id ))
    ; __append("\" data-accepted=\"")
    ; __append(escapeFn( (!accepted || tradelocked != null ? 0 : 1) ))
    ; __append("\" data-name=\"")
    ; __append(escapeFn( fullname ))
    ; __append("\" data-price=\"")
    ; __append(escapeFn( price ))
    ; __append("\" data-items=\"")
    ; __append(escapeFn( JSON.stringify([{ id, hashname, fullname, title, subtitle, exterior, image, price, offset, quality, stickers, charms, wear }]) ))
    ; __append("\" data-bot=\"")
    ; __append(escapeFn( bot ))
    ; __append("\">\r\n    <div class=\"selected flex justify-center items-center font-8\"><i class=\"fa fa-check\" aria-hidden=\"true\"></i></div>\r\n\r\n    <div class=\"image flex row justify-center items-center relative\">\r\n        <img class=\"transition-5\" src=\"")
    ; __line = 5
    ; __append(escapeFn( image ))
    ; __append("\">\r\n\r\n        ")
    ; __line = 7
    ;  if(stickers.length > 0){ 
    ; __append("\r\n            <div class=\"stickers flex wrap column justify-end\">\r\n                ")
    ; __line = 9
    ;  stickers.forEach(function(sticker){ 
    ; __append("\r\n                    <div class=\"sticker flex justify-center items-center\" title=\"")
    ; __line = 10
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                        <img src=\"")
    ; __line = 11
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                    </div>\r\n                ")
    ; __line = 13
    ;  }); 
    ; __append("\r\n            </div>\r\n        ")
    ; __line = 15
    ;  } 
    ; __append("\r\n\r\n        ")
    ; __line = 17
    ;  if(charms.length > 0){ 
    ; __append("\r\n            <div class=\"charms flex wrap column justify-end\">\r\n                ")
    ; __line = 19
    ;  charms.forEach(function(charm){ 
    ; __append("\r\n                    <div class=\"charm flex justify-center items-center\" title=\"")
    ; __line = 20
    ; __append(escapeFn( charm.name ))
    ; __append("\">\r\n                        <img src=\"")
    ; __line = 21
    ; __append(escapeFn( charm.image ))
    ; __append("\">\r\n                    </div>\r\n                ")
    ; __line = 23
    ;  }); 
    ; __append("\r\n            </div>\r\n        ")
    ; __line = 25
    ;  } 
    ; __append("\r\n    </div>\r\n\r\n    <div class=\"flex column gap-2\">\r\n        <div class=\"flex row gap-2 items-end justify-between\">\r\n            ")
    ; __line = 30
    ;  if(title != null){ 
    ; __append("\r\n                ")
    ; __line = 31
    ;  if(subtitle != null){ 
    ; __append("\r\n                    <div class=\"name flex column justify-between gap-1 overflow-h\">\r\n                        <div class=\"text-bold text-muted-foreground font-5 ellipsis\">")
    ; __line = 33
    ; __append(escapeFn( title ))
    ; __append("</div>\r\n                        <div class=\"text-bold font-7 ellipsis\">")
    ; __line = 34
    ; __append(escapeFn( subtitle ))
    ; __append("</div>\r\n                    </div>\r\n                ")
    ; __line = 36
    ;  } else { 
    ; __append("\r\n                    <div class=\"name flex column justify-end overflow-h\">\r\n                        <div class=\"text-bold font-7 ellipsis\">")
    ; __line = 38
    ; __append(escapeFn( title ))
    ; __append("</div>\r\n                    </div>\r\n                ")
    ; __line = 40
    ;  } 
    ; __append("\r\n            ")
    ; __line = 41
    ;  } 
    ; __append("\r\n\r\n            ")
    ; __line = 43
    ;  if(tradelocked != null){ 
    ; __append("\r\n                ")
    ; __line = 44
    ;  if(tradelocked != null){ 
    ; __append("\r\n                    <div class=\"info font-4 bg-danger bg-opacity-50 border-danger border-1 rounded-0 p-1 flex row items-center gap-1\">\r\n                        <i class=\"fa fa-lock\" aria-hidden=\"true\"></i>\r\n                        <span>")
    ; __line = 47
    ; __append(escapeFn( Math.floor((tradelocked - time()) / (24 * 60 * 60)) ))
    ; __append("D ")
    ; __append(escapeFn( Math.floor(((tradelocked - time()) % (24 * 60 * 60)) / (60 * 60)) ))
    ; __append("H</span>\r\n                    </div>\r\n                ")
    ; __line = 49
    ;  } else { 
    ; __append("\r\n                    <div class=\"info font-4 bg-success bg-opacity-50 border-danger border-1 rounded-0 p-1 flex row items-center gap-1\">\r\n                        <i class=\"fa fa-lock\" aria-hidden=\"true\"></i>\r\n                        <span>Instant</span>\r\n                    </div>\r\n                ")
    ; __line = 54
    ;  } 
    ; __append("\r\n            ")
    ; __line = 55
    ;  } 
    ; __append("\r\n        </div>\r\n\r\n        <div class=\"flex row items-center justify-between gap-2\">\r\n            <div class=\"price flex row items-center gap-1\">\r\n                <div class=\"coin main\"></div>\r\n                <span class=\"text-bold font-7\">")
    ; __line = 61
    ; __append(escapeFn( price ))
    ; __append("</span>\r\n            </div>\r\n\r\n            ")
    ; __line = 64
    ;  if(offset > 0){ 
    ; __append("\r\n                <span class=\"text-muted-foreground font-5\">+")
    ; __line = 65
    ; __append(escapeFn( offset ))
    ; __append("%</span>\r\n            ")
    ; __line = 66
    ;  } else if(offset < 0) { 
    ; __append("\r\n                <span class=\"text-muted-foreground font-5\">-")
    ; __line = 67
    ; __append(escapeFn( -offset ))
    ; __append("%</span>\r\n            ")
    ; __line = 68
    ;  } 
    ; __append("\r\n        </div>\r\n\r\n        ")
    ; __line = 71
    ;  if(wear != null){ 
    ; __append("\r\n            <div class=\"wear flex column justify-between gap-2\">\r\n                <div class=\"flex row relative\">\r\n                    ")
    ; __line = 74
    ;  var left = 'style="left: ' + wear * 100 + '%;"'; 
    ; __append("\r\n\r\n                    <div class=\"pointer flex justify-center width-0\" ")
    ; __line = 76
    ; __append( left )
    ; __append("></div>\r\n\r\n                    <div class=\"line fn\"></div>\r\n                    <div class=\"line mw\"></div>\r\n                    <div class=\"line ft\"></div>\r\n                    <div class=\"line ww\"></div>\r\n                    <div class=\"line bs\"></div>\r\n                </div>\r\n\r\n                ")
    ; __line = 85
    ;  if(exterior != null){ 
    ; __append("\r\n                    <div class=\"text-bold font-6 ")
    ; __line = 86
    ; __append(escapeFn( { 'Battle-Scarred': 'bs', 'Well-Worn': 'ww', 'Field-Tested': 'ft', 'Minimal Wear': 'mw', 'Factory New': 'fn' }[exterior] ))
    ; __append("\">")
    ; __append(escapeFn( { 'Battle-Scarred': 'BS', 'Well-Worn': 'WW', 'Field-Tested': 'FT', 'Minimal Wear': 'MW', 'Factory New': 'FN' }[exterior] ))
    ; __append(" - ")
    ; __append(escapeFn( wear ))
    ; __append("</div>\r\n                ")
    ; __line = 87
    ;  } else { 
    ; __append("\r\n                    <div class=\"text-bold font-6\">")
    ; __line = 88
    ; __append(escapeFn( wear ))
    ; __append("</div>\r\n                ")
    ; __line = 89
    ;  } 
    ; __append("\r\n            </div>\r\n        ")
    ; __line = 91
    ;  } else { 
    ; __append("\r\n            <div class=\"wear flex row items-end relative\"></div>\r\n        ")
    ; __line = 93
    ;  } 
    ; __append("\r\n    </div>\r\n</div>")
    ; __line = 95
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}