function chatUserMessage(data) {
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
  , __lines = "<div class=\"chat-message flex column gap-2 relative p-1 chat-content-<%= { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] %>\" data-message=\"<%= id %>\">\r\n    <div class=\"flex row items-center gap-1 relative width-full pl-1\">\r\n        <% with ({ user, size: 'medium', classes: [], features: [] }) { %><div class=\"avatar-field rounded-full <%= classes.join(' ') %> <%= [ 'tier-steel', 'tier-bronze', 'tier-silver', 'tier-gold', 'tier-diamond' ][Math.floor(user.level / 25)] %> relative\">\r\n    <img class=\"avatar icon-<%= size %> rounded-full\" src=\"<%= user.avatar %>\">\r\n    <div class=\"level sup-<%= size %>-left flex justify-center items-center b-d2 rounded-full\"><%= user.level %></div>\r\n\r\n    <% features.forEach(function(item){ %>\r\n        <%- item %>\r\n    <% }); %>\r\n</div><% } %>\r\n\r\n        <div class=\"chat-message-header flex column justify-center gap-1\">\r\n            <div class=\"flex row gap-4 justify-between items-center\">\r\n                <div class=\"chat-message-name chat-link-<%= { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] %> ellipsis\">\r\n                    <% if(rank != 0) { %>\r\n                        <div class=\"chat-message-rank mr-1 rounded-0 chat-rank-<%= { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] %>\"><%= { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] %></div>\r\n                    <% } %>\r\n\r\n                    <%= user.name %>\r\n                </div>\r\n\r\n                <div class=\"chat-message-open-menu font-7 text-muted-foreground pointer pr-1 pl-1\"><i class=\"fa fa-ellipsis-h\" aria-hidden=\"true\"></i></div>\r\n            </div>\r\n\r\n            <div class=\"chat-message-time\"><%= time %></div>\r\n\r\n            <%- script %>\r\n        </div>\r\n\r\n        <div class=\"chat-message-menu bg-secondary b-l2 rounded-1 p-1 flex column hidden transition-2\">\r\n            <div class=\"chat-message-menu-item bg-secondary flex row items-center gap-2 p-2 rounded-1\">Loading...</div>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"flex column gap-2 bg-card p-2 rounded-1\">\r\n        <% if(reply != null){ %>\r\n            <div class=\"chat-reply flex row items-center gap-2\">\r\n                <i class=\"fa fa-reply\" aria-hidden=\"true\"></i>\r\n\r\n                <div class=\"inline-block\">\r\n                    <img class=\"avatar\" src=\"<%= reply.user.avatar %>\">\r\n\r\n                    <span class=\"name\"><%= reply.user.name %></span>\r\n                    <span class=\"message\"><%- reply.message %></span>\r\n                </div>\r\n            </div>\r\n        <% } %>\r\n\r\n        <div class=\"chat-message-content\"><%- message %></div>\r\n    </div>\r\n</div>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"chat-message flex column gap-2 relative p-1 chat-content-")
    ; __append(escapeFn( { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] ))
    ; __append("\" data-message=\"")
    ; __append(escapeFn( id ))
    ; __append("\">\r\n    <div class=\"flex row items-center gap-1 relative width-full pl-1\">\r\n        ")
    ; __line = 3
    ;  with ({ user, size: 'medium', classes: [], features: [] }) { 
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
    ; __append("\r\n\r\n        <div class=\"chat-message-header flex column justify-center gap-1\">\r\n            <div class=\"flex row gap-4 justify-between items-center\">\r\n                <div class=\"chat-message-name chat-link-")
    ; __line = 14
    ; __append(escapeFn( { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] ))
    ; __append(" ellipsis\">\r\n                    ")
    ; __line = 15
    ;  if(rank != 0) { 
    ; __append("\r\n                        <div class=\"chat-message-rank mr-1 rounded-0 chat-rank-")
    ; __line = 16
    ; __append(escapeFn( { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] ))
    ; __append("\">")
    ; __append(escapeFn( { '0': 'member', '1': 'admin', '2': 'moderator', '3': 'helper', '4': 'veteran', '5': 'pro', '6': 'youtuber', '7': 'streamer', '8': 'developer', '100': 'owner' }[rank] ))
    ; __append("</div>\r\n                    ")
    ; __line = 17
    ;  } 
    ; __append("\r\n\r\n                    ")
    ; __line = 19
    ; __append(escapeFn( user.name ))
    ; __append("\r\n                </div>\r\n\r\n                <div class=\"chat-message-open-menu font-7 text-muted-foreground pointer pr-1 pl-1\"><i class=\"fa fa-ellipsis-h\" aria-hidden=\"true\"></i></div>\r\n            </div>\r\n\r\n            <div class=\"chat-message-time\">")
    ; __line = 25
    ; __append(escapeFn( time ))
    ; __append("</div>\r\n\r\n            ")
    ; __line = 27
    ; __append( script )
    ; __append("\r\n        </div>\r\n\r\n        <div class=\"chat-message-menu bg-secondary b-l2 rounded-1 p-1 flex column hidden transition-2\">\r\n            <div class=\"chat-message-menu-item bg-secondary flex row items-center gap-2 p-2 rounded-1\">Loading...</div>\r\n        </div>\r\n    </div>\r\n\r\n    <div class=\"flex column gap-2 bg-card p-2 rounded-1\">\r\n        ")
    ; __line = 36
    ;  if(reply != null){ 
    ; __append("\r\n            <div class=\"chat-reply flex row items-center gap-2\">\r\n                <i class=\"fa fa-reply\" aria-hidden=\"true\"></i>\r\n\r\n                <div class=\"inline-block\">\r\n                    <img class=\"avatar\" src=\"")
    ; __line = 41
    ; __append(escapeFn( reply.user.avatar ))
    ; __append("\">\r\n\r\n                    <span class=\"name\">")
    ; __line = 43
    ; __append(escapeFn( reply.user.name ))
    ; __append("</span>\r\n                    <span class=\"message\">")
    ; __line = 44
    ; __append( reply.message )
    ; __append("</span>\r\n                </div>\r\n            </div>\r\n        ")
    ; __line = 47
    ;  } 
    ; __append("\r\n\r\n        <div class=\"chat-message-content\">")
    ; __line = 49
    ; __append( message )
    ; __append("</div>\r\n    </div>\r\n</div>")
    ; __line = 51
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
    return anonymous(data);
}