function paymentSkinOrder(data) {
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
  , __lines = "<div class=\"item bundle_offer unselectable flex column\" data-items=\"<%= JSON.stringify(items) %>\">\r\n    <div class=\"listing-slot <%= items[0].quality %> rounded-0\">\r\n        <% if(items.length == 1){ %>\r\n            <% if(items[0].exterior != null){ %><div class=\"item-quality text-left\"><%= items[0].exterior %></div><% } %>\r\n\r\n            <div class=\"item-image-content flex items-center justify-center p-2\">\r\n                <img class=\"item-image transition-5\" src=\"<%= items[0].image %>\">\r\n            </div>\r\n\r\n            <% if(items[0].stickers.length > 0){ %>\r\n                <div class=\"item-stickers-content flex justify-end\">\r\n                    <div class=\"item-stickers flex\">\r\n                        <% items[0].stickers.forEach(function(sticker){ %>\r\n                            <div class=\"item-sticker flex justify-start\" title=\"<%= sticker.name %>\">\r\n                                <img src=\"<%= sticker.image %>\">\r\n                            </div>\r\n                        <% }); %>\r\n                    </div>\r\n                </div>\r\n            <% } %>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <% if(items[0].title != null){ %>\r\n                    <% if(items[0].subtitle != null){ %>\r\n                        <div class=\"item-brand ellipsis\"><%= items[0].title %></div>\r\n                        <div class=\"item-name ellipsis\"><%= items[0].subtitle %></div>\r\n                    <% } else { %>\r\n                        <div class=\"item-name ellipsis\"><%= items[0].title %></div>\r\n                    <% } %>\r\n                <% } %>\r\n            </div>\r\n\r\n            <% if(items[0].wear != null){ %>\r\n                <div class=\"item-wear-bar flex column justify-end\">\r\n                    <% var left = 'style=\"left: ' + items[0].wear * 100 + '%;\"'; %>\r\n\r\n                    <div class=\"wear-bar-pointer flex justify-center width-0\" <%- left %>></div>\r\n                    <div class=\"wear-bar-content rounded-1\">\r\n                        <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                    </div>\r\n                </div>\r\n\r\n                <div class=\"item-wear text-right\">~<%= items[0].wear %></div>\r\n            <% } %>\r\n        <% } else { %>\r\n            <div class=\"item-image-content item-bundle-content flex items-center justify-center p-2\">\r\n                <% for(var i = 0; i < 3; i++){ %>\r\n                    <div class=\"item-bundle flex items-center\">\r\n                        <% if(i < items.length) { %>\r\n                            <img class=\"item-bundle-image transition-5\" src=\"<%= items[i].image %>\">\r\n\r\n                            <% if(items[i].stickers && items[i].stickers.length > 0){ %>\r\n                                <div class=\"item-bundle-stickers-content\">\r\n                                    <div class=\"item-stickers flex\">\r\n                                        <% items[i].stickers.forEach(function(sticker){ %>\r\n                                            <div class=\"item-sticker flex justify-start\" title=\"<%= sticker.name %>\">\r\n                                                <img src=\"<%= sticker.image %>\">\r\n                                            </div>\r\n                                        <% }); %>\r\n                                    </div>\r\n                                </div>\r\n                            <% } %>\r\n                        <% } %>\r\n                    </div>\r\n                <% } %>\r\n\r\n                <div class=\"item-bundle flex items-center view_more_bundle\">\r\n                    <% if(items.length > 3){ %>\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">+<%= items.length - 3 %></div>\r\n                            <div class=\"font-6\">more</div>\r\n                        </div>\r\n                    <% } else { %>\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\"><%= items.length %> Items</div>\r\n                            <div class=\"font-6\">view</div>\r\n                        </div>\r\n                    <% } %>\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <div class=\"item-brand ellipsis\">Items bundle x<%= items.length %></div>\r\n                <div class=\"item-name ellipsis\"><%= {'cs2': 'CS2', 'dota2': 'Dota 2', 'rust': 'Rust', 'tf2': 'Team Fortress 2'}[game] %></div>\r\n            </div>\r\n        <% } %>\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span><%= price %></span>\r\n\r\n            <% if(offset > 0){ %>\r\n                <span class=\"text-danger font-6\">(+<%= offset %>%)</span>\r\n            <% } else if(offset < 0) { %>\r\n                <span class=\"text-success font-6\">(-<%= -offset %>%)</span>\r\n            <% } %>\r\n        </div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item bundle_offer unselectable flex column\" data-items=\"")
    ; __append(escapeFn( JSON.stringify(items) ))
    ; __append("\">\r\n    <div class=\"listing-slot ")
    ; __line = 2
    ; __append(escapeFn( items[0].quality ))
    ; __append(" rounded-0\">\r\n        ")
    ; __line = 3
    ;  if(items.length == 1){ 
    ; __append("\r\n            ")
    ; __line = 4
    ;  if(items[0].exterior != null){ 
    ; __append("<div class=\"item-quality text-left\">")
    ; __append(escapeFn( items[0].exterior ))
    ; __append("</div>")
    ;  } 
    ; __append("\r\n\r\n            <div class=\"item-image-content flex items-center justify-center p-2\">\r\n                <img class=\"item-image transition-5\" src=\"")
    ; __line = 7
    ; __append(escapeFn( items[0].image ))
    ; __append("\">\r\n            </div>\r\n\r\n            ")
    ; __line = 10
    ;  if(items[0].stickers.length > 0){ 
    ; __append("\r\n                <div class=\"item-stickers-content flex justify-end\">\r\n                    <div class=\"item-stickers flex\">\r\n                        ")
    ; __line = 13
    ;  items[0].stickers.forEach(function(sticker){ 
    ; __append("\r\n                            <div class=\"item-sticker flex justify-start\" title=\"")
    ; __line = 14
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                                <img src=\"")
    ; __line = 15
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                            </div>\r\n                        ")
    ; __line = 17
    ;  }); 
    ; __append("\r\n                    </div>\r\n                </div>\r\n            ")
    ; __line = 20
    ;  } 
    ; __append("\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                ")
    ; __line = 23
    ;  if(items[0].title != null){ 
    ; __append("\r\n                    ")
    ; __line = 24
    ;  if(items[0].subtitle != null){ 
    ; __append("\r\n                        <div class=\"item-brand ellipsis\">")
    ; __line = 25
    ; __append(escapeFn( items[0].title ))
    ; __append("</div>\r\n                        <div class=\"item-name ellipsis\">")
    ; __line = 26
    ; __append(escapeFn( items[0].subtitle ))
    ; __append("</div>\r\n                    ")
    ; __line = 27
    ;  } else { 
    ; __append("\r\n                        <div class=\"item-name ellipsis\">")
    ; __line = 28
    ; __append(escapeFn( items[0].title ))
    ; __append("</div>\r\n                    ")
    ; __line = 29
    ;  } 
    ; __append("\r\n                ")
    ; __line = 30
    ;  } 
    ; __append("\r\n            </div>\r\n\r\n            ")
    ; __line = 33
    ;  if(items[0].wear != null){ 
    ; __append("\r\n                <div class=\"item-wear-bar flex column justify-end\">\r\n                    ")
    ; __line = 35
    ;  var left = 'style="left: ' + items[0].wear * 100 + '%;"'; 
    ; __append("\r\n\r\n                    <div class=\"wear-bar-pointer flex justify-center width-0\" ")
    ; __line = 37
    ; __append( left )
    ; __append("></div>\r\n                    <div class=\"wear-bar-content rounded-1\">\r\n                        <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                    </div>\r\n                </div>\r\n\r\n                <div class=\"item-wear text-right\">~")
    ; __line = 47
    ; __append(escapeFn( items[0].wear ))
    ; __append("</div>\r\n            ")
    ; __line = 48
    ;  } 
    ; __append("\r\n        ")
    ; __line = 49
    ;  } else { 
    ; __append("\r\n            <div class=\"item-image-content item-bundle-content flex items-center justify-center p-2\">\r\n                ")
    ; __line = 51
    ;  for(var i = 0; i < 3; i++){ 
    ; __append("\r\n                    <div class=\"item-bundle flex items-center\">\r\n                        ")
    ; __line = 53
    ;  if(i < items.length) { 
    ; __append("\r\n                            <img class=\"item-bundle-image transition-5\" src=\"")
    ; __line = 54
    ; __append(escapeFn( items[i].image ))
    ; __append("\">\r\n\r\n                            ")
    ; __line = 56
    ;  if(items[i].stickers && items[i].stickers.length > 0){ 
    ; __append("\r\n                                <div class=\"item-bundle-stickers-content\">\r\n                                    <div class=\"item-stickers flex\">\r\n                                        ")
    ; __line = 59
    ;  items[i].stickers.forEach(function(sticker){ 
    ; __append("\r\n                                            <div class=\"item-sticker flex justify-start\" title=\"")
    ; __line = 60
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                                                <img src=\"")
    ; __line = 61
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                                            </div>\r\n                                        ")
    ; __line = 63
    ;  }); 
    ; __append("\r\n                                    </div>\r\n                                </div>\r\n                            ")
    ; __line = 66
    ;  } 
    ; __append("\r\n                        ")
    ; __line = 67
    ;  } 
    ; __append("\r\n                    </div>\r\n                ")
    ; __line = 69
    ;  } 
    ; __append("\r\n\r\n                <div class=\"item-bundle flex items-center view_more_bundle\">\r\n                    ")
    ; __line = 72
    ;  if(items.length > 3){ 
    ; __append("\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">+")
    ; __line = 74
    ; __append(escapeFn( items.length - 3 ))
    ; __append("</div>\r\n                            <div class=\"font-6\">more</div>\r\n                        </div>\r\n                    ")
    ; __line = 77
    ;  } else { 
    ; __append("\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">")
    ; __line = 79
    ; __append(escapeFn( items.length ))
    ; __append(" Items</div>\r\n                            <div class=\"font-6\">view</div>\r\n                        </div>\r\n                    ")
    ; __line = 82
    ;  } 
    ; __append("\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <div class=\"item-brand ellipsis\">Items bundle x")
    ; __line = 87
    ; __append(escapeFn( items.length ))
    ; __append("</div>\r\n                <div class=\"item-name ellipsis\">")
    ; __line = 88
    ; __append(escapeFn( {'cs2': 'CS2', 'dota2': 'Dota 2', 'rust': 'Rust', 'tf2': 'Team Fortress 2'}[game] ))
    ; __append("</div>\r\n            </div>\r\n        ")
    ; __line = 90
    ;  } 
    ; __append("\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span>")
    ; __line = 94
    ; __append(escapeFn( price ))
    ; __append("</span>\r\n\r\n            ")
    ; __line = 96
    ;  if(offset > 0){ 
    ; __append("\r\n                <span class=\"text-danger font-6\">(+")
    ; __line = 97
    ; __append(escapeFn( offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 98
    ;  } else if(offset < 0) { 
    ; __append("\r\n                <span class=\"text-success font-6\">(-")
    ; __line = 99
    ; __append(escapeFn( -offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 100
    ;  } 
    ; __append("\r\n        </div>\r\n    </div>\r\n</div>")
    ; __line = 103
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}