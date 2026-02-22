function paymentSkinPending(data) {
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
  , __lines = "<div class=\"item bundle_offer unselectable flex column p-1 rounded-1\" data-id=\"<%= id %>\" data-method=\"<%= method %>\" data-price=\"<%= price %>\" data-offer=\"<%= JSON.stringify({ type, method, game, status, data }) %>\" data-items=\"<%= JSON.stringify(items) %>\">\r\n    <div class=\"item-pending-title text-left text-upper\"><%= type %> <%= method %></div>\r\n\r\n    <div class=\"listing-slot <%= items[0].quality %> rounded-0\">\r\n        <div class=\"item-bundle-settings transition-5\" style=\"opacity: 0; display: unset;\">\r\n            <div class=\"flex column gap-2 items-center justify-center height-full width-full\">\r\n                <button class=\"button button-primary shadow-2 inspect_pending_offer\">INSPECT</button>\r\n            </div>\r\n        </div>\r\n\r\n        <% if(items.length == 1){ %>\r\n            <% if(items[0].exterior != null){ %><div class=\"item-quality text-left\"><%= items[0].exterior %></div><% } %>\r\n\r\n            <div class=\"item-image-content flex items-center justify-center p-2\">\r\n                <img class=\"item-image transition-5\" src=\"<%= items[0].image %>\">\r\n            </div>\r\n\r\n            <% if(items[0].stickers.length > 0){ %>\r\n                <div class=\"item-stickers-content flex justify-end\">\r\n                    <div class=\"item-stickers flex\">\r\n                        <% items[0].stickers.forEach(function(sticker){ %>\r\n                            <div class=\"item-sticker flex justify-start\" title=\"<%= sticker.name %>\">\r\n                                <img src=\"<%= sticker.image %>\">\r\n                            </div>\r\n                        <% }); %>\r\n                    </div>\r\n                </div>\r\n            <% } %>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <% if(items[0].title != null){ %>\r\n                    <% if(items[0].subtitle != null){ %>\r\n                        <div class=\"item-brand ellipsis\"><%= items[0].title %></div>\r\n                        <div class=\"item-name ellipsis\"><%= items[0].subtitle %></div>\r\n                    <% } else { %>\r\n                        <div class=\"item-name ellipsis\"><%= items[0].title %></div>\r\n                    <% } %>\r\n                <% } %>\r\n            </div>\r\n\r\n            <% if(items[0].wear != null){ %>\r\n                <div class=\"item-wear-bar flex column justify-end\">\r\n                    <% var left = 'style=\"left: ' + items[0].wear * 100 + '%;\"'; %>\r\n\r\n                    <div class=\"wear-bar-pointer flex justify-center width-0\" <%- left %>></div>\r\n                    <div class=\"wear-bar-content rounded-1\">\r\n                        <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                    </div>\r\n                </div>\r\n\r\n                <div class=\"item-wear text-right\">~<%= items[0].wear %></div>\r\n            <% } %>\r\n        <% } else { %>\r\n            <div class=\"item-image-content item-bundle-content flex items-center justify-center p-2\">\r\n                <% for(var i = 0; i < 3; i++){ %>\r\n                    <div class=\"item-bundle flex items-center\">\r\n                        <% if(i < items.length) { %>\r\n                            <img class=\"item-bundle-image transition-5\" src=\"<%= items[i].image %>\">\r\n\r\n                            <% if(items[i].stickers && items[i].stickers.length > 0){ %>\r\n                                <div class=\"item-bundle-stickers-content\">\r\n                                    <div class=\"item-stickers flex\">\r\n                                        <% items[i].stickers.forEach(function(sticker){ %>\r\n                                            <div class=\"item-sticker flex justify-start\" title=\"<%= sticker.name %>\">\r\n                                                <img src=\"<%= sticker.image %>\">\r\n                                            </div>\r\n                                        <% }); %>\r\n                                    </div>\r\n                                </div>\r\n                            <% } %>\r\n                        <% } %>\r\n                    </div>\r\n                <% } %>\r\n\r\n                <div class=\"item-bundle flex items-center view_more_bundle\">\r\n                    <% if(items.length > 3){ %>\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">+<%= items.length - 3 %></div>\r\n                            <div class=\"font-6\">more</div>\r\n                        </div>\r\n                    <% } else { %>\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\"><%= items.length %> Items</div>\r\n                            <div class=\"font-6\">view</div>\r\n                        </div>\r\n                    <% } %>\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <div class=\"item-brand ellipsis\">Items bundle x<%= items.length %></div>\r\n                <div class=\"item-name ellipsis\"><%= {'cs2': 'CS2', 'dota2': 'Dota 2', 'rust': 'Rust', 'tf2': 'Team Fortress 2'}[game] %></div>\r\n            </div>\r\n        <% } %>\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span><%= price %></span>\r\n\r\n            <% if(offset > 0){ %>\r\n                <span class=\"text-danger font-6\">(+<%= offset %>%)</span>\r\n            <% } else if(offset < 0) { %>\r\n                <span class=\"text-success font-6\">(-<%= -offset %>%)</span>\r\n            <% } %>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"item-pending-status text-center\"><%= {\r\n        'steam': {\r\n            '-1': 'Offer declined',\r\n            '0': 'Waiting for bot confirmation...',\r\n            '1': 'Waiting for accepting...',\r\n            '2': 'Waiting for clearing...',\r\n            '3': 'Offer accepted'\r\n        }\r\n    }[method][status] %></div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"item bundle_offer unselectable flex column p-1 rounded-1\" data-id=\"")
    ; __append(escapeFn( id ))
    ; __append("\" data-method=\"")
    ; __append(escapeFn( method ))
    ; __append("\" data-price=\"")
    ; __append(escapeFn( price ))
    ; __append("\" data-offer=\"")
    ; __append(escapeFn( JSON.stringify({ type, method, game, status, data }) ))
    ; __append("\" data-items=\"")
    ; __append(escapeFn( JSON.stringify(items) ))
    ; __append("\">\r\n    <div class=\"item-pending-title text-left text-upper\">")
    ; __line = 2
    ; __append(escapeFn( type ))
    ; __append(" ")
    ; __append(escapeFn( method ))
    ; __append("</div>\r\n\r\n    <div class=\"listing-slot ")
    ; __line = 4
    ; __append(escapeFn( items[0].quality ))
    ; __append(" rounded-0\">\r\n        <div class=\"item-bundle-settings transition-5\" style=\"opacity: 0; display: unset;\">\r\n            <div class=\"flex column gap-2 items-center justify-center height-full width-full\">\r\n                <button class=\"button button-primary shadow-2 inspect_pending_offer\">INSPECT</button>\r\n            </div>\r\n        </div>\r\n\r\n        ")
    ; __line = 11
    ;  if(items.length == 1){ 
    ; __append("\r\n            ")
    ; __line = 12
    ;  if(items[0].exterior != null){ 
    ; __append("<div class=\"item-quality text-left\">")
    ; __append(escapeFn( items[0].exterior ))
    ; __append("</div>")
    ;  } 
    ; __append("\r\n\r\n            <div class=\"item-image-content flex items-center justify-center p-2\">\r\n                <img class=\"item-image transition-5\" src=\"")
    ; __line = 15
    ; __append(escapeFn( items[0].image ))
    ; __append("\">\r\n            </div>\r\n\r\n            ")
    ; __line = 18
    ;  if(items[0].stickers.length > 0){ 
    ; __append("\r\n                <div class=\"item-stickers-content flex justify-end\">\r\n                    <div class=\"item-stickers flex\">\r\n                        ")
    ; __line = 21
    ;  items[0].stickers.forEach(function(sticker){ 
    ; __append("\r\n                            <div class=\"item-sticker flex justify-start\" title=\"")
    ; __line = 22
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                                <img src=\"")
    ; __line = 23
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                            </div>\r\n                        ")
    ; __line = 25
    ;  }); 
    ; __append("\r\n                    </div>\r\n                </div>\r\n            ")
    ; __line = 28
    ;  } 
    ; __append("\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                ")
    ; __line = 31
    ;  if(items[0].title != null){ 
    ; __append("\r\n                    ")
    ; __line = 32
    ;  if(items[0].subtitle != null){ 
    ; __append("\r\n                        <div class=\"item-brand ellipsis\">")
    ; __line = 33
    ; __append(escapeFn( items[0].title ))
    ; __append("</div>\r\n                        <div class=\"item-name ellipsis\">")
    ; __line = 34
    ; __append(escapeFn( items[0].subtitle ))
    ; __append("</div>\r\n                    ")
    ; __line = 35
    ;  } else { 
    ; __append("\r\n                        <div class=\"item-name ellipsis\">")
    ; __line = 36
    ; __append(escapeFn( items[0].title ))
    ; __append("</div>\r\n                    ")
    ; __line = 37
    ;  } 
    ; __append("\r\n                ")
    ; __line = 38
    ;  } 
    ; __append("\r\n            </div>\r\n\r\n            ")
    ; __line = 41
    ;  if(items[0].wear != null){ 
    ; __append("\r\n                <div class=\"item-wear-bar flex column justify-end\">\r\n                    ")
    ; __line = 43
    ;  var left = 'style="left: ' + items[0].wear * 100 + '%;"'; 
    ; __append("\r\n\r\n                    <div class=\"wear-bar-pointer flex justify-center width-0\" ")
    ; __line = 45
    ; __append( left )
    ; __append("></div>\r\n                    <div class=\"wear-bar-content rounded-1\">\r\n                        <div class=\"wear-bar-exterior wear-bar-content-fn\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-mw\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ft\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-ww\"></div>\r\n                        <div class=\"wear-bar-exterior wear-bar-content-bs\"></div>\r\n                    </div>\r\n                </div>\r\n\r\n                <div class=\"item-wear text-right\">~")
    ; __line = 55
    ; __append(escapeFn( items[0].wear ))
    ; __append("</div>\r\n            ")
    ; __line = 56
    ;  } 
    ; __append("\r\n        ")
    ; __line = 57
    ;  } else { 
    ; __append("\r\n            <div class=\"item-image-content item-bundle-content flex items-center justify-center p-2\">\r\n                ")
    ; __line = 59
    ;  for(var i = 0; i < 3; i++){ 
    ; __append("\r\n                    <div class=\"item-bundle flex items-center\">\r\n                        ")
    ; __line = 61
    ;  if(i < items.length) { 
    ; __append("\r\n                            <img class=\"item-bundle-image transition-5\" src=\"")
    ; __line = 62
    ; __append(escapeFn( items[i].image ))
    ; __append("\">\r\n\r\n                            ")
    ; __line = 64
    ;  if(items[i].stickers && items[i].stickers.length > 0){ 
    ; __append("\r\n                                <div class=\"item-bundle-stickers-content\">\r\n                                    <div class=\"item-stickers flex\">\r\n                                        ")
    ; __line = 67
    ;  items[i].stickers.forEach(function(sticker){ 
    ; __append("\r\n                                            <div class=\"item-sticker flex justify-start\" title=\"")
    ; __line = 68
    ; __append(escapeFn( sticker.name ))
    ; __append("\">\r\n                                                <img src=\"")
    ; __line = 69
    ; __append(escapeFn( sticker.image ))
    ; __append("\">\r\n                                            </div>\r\n                                        ")
    ; __line = 71
    ;  }); 
    ; __append("\r\n                                    </div>\r\n                                </div>\r\n                            ")
    ; __line = 74
    ;  } 
    ; __append("\r\n                        ")
    ; __line = 75
    ;  } 
    ; __append("\r\n                    </div>\r\n                ")
    ; __line = 77
    ;  } 
    ; __append("\r\n\r\n                <div class=\"item-bundle flex items-center view_more_bundle\">\r\n                    ")
    ; __line = 80
    ;  if(items.length > 3){ 
    ; __append("\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">+")
    ; __line = 82
    ; __append(escapeFn( items.length - 3 ))
    ; __append("</div>\r\n                            <div class=\"font-6\">more</div>\r\n                        </div>\r\n                    ")
    ; __line = 85
    ;  } else { 
    ; __append("\r\n                        <div class=\"item-bundle-image-more text-center\">\r\n                            <div class=\"font-8\">")
    ; __line = 87
    ; __append(escapeFn( items.length ))
    ; __append(" Items</div>\r\n                            <div class=\"font-6\">view</div>\r\n                        </div>\r\n                    ")
    ; __line = 90
    ;  } 
    ; __append("\r\n                </div>\r\n            </div>\r\n\r\n            <div class=\"item-name-content text-left\">\r\n                <div class=\"item-brand ellipsis\">Items bundle x")
    ; __line = 95
    ; __append(escapeFn( items.length ))
    ; __append("</div>\r\n                <div class=\"item-name ellipsis\">")
    ; __line = 96
    ; __append(escapeFn( {'cs2': 'CS2', 'dota2': 'Dota 2', 'rust': 'Rust', 'tf2': 'Team Fortress 2'}[game] ))
    ; __append("</div>\r\n            </div>\r\n        ")
    ; __line = 98
    ;  } 
    ; __append("\r\n\r\n        <div class=\"item-price flex row items-center justify-left gap-1\">\r\n            <div class=\"coin main\"></div>\r\n            <span>")
    ; __line = 102
    ; __append(escapeFn( price ))
    ; __append("</span>\r\n\r\n            ")
    ; __line = 104
    ;  if(offset > 0){ 
    ; __append("\r\n                <span class=\"text-danger font-6\">(+")
    ; __line = 105
    ; __append(escapeFn( offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 106
    ;  } else if(offset < 0) { 
    ; __append("\r\n                <span class=\"text-success font-6\">(-")
    ; __line = 107
    ; __append(escapeFn( -offset ))
    ; __append("%)</span>\r\n            ")
    ; __line = 108
    ;  } 
    ; __append("\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"item-pending-status text-center\">")
    ; __line = 112
    ; __append(escapeFn( {
        'steam': {
            '-1': 'Offer declined',
            '0': 'Waiting for bot confirmation...',
            '1': 'Waiting for accepting...',
            '2': 'Waiting for clearing...',
            '3': 'Offer accepted'
        }
    }[method][status] ))
    ; __line = 120
    ; __append("</div>\r\n</div>")
    ; __line = 121
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}