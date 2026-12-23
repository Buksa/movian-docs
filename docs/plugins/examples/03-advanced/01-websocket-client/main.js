/**
 * WebSocket Client Example
 * 
 * Real-time communication with WebSocket server.
 * Uses the movian/websocket wrapper; wss:// requires an OpenSSL-enabled build.
 */

var page = require('movian/page');
var service = require('movian/service');
var popup = require('movian/popup');
var WebSocketClient = require('websocket').w3cwebsocket;

var ws = null;
var connected = false;

new page.Route("example:websocket:", function(page) {
  page.type = "directory";
  page.metadata.title = "WebSocket Demo";

  page.appendAction("Connect / Disconnect", function() {
    if (ws) {
      ws.close();
      ws = null;
      connected = false;
      popup.notify("Disconnected", 3);
      return;
    }

    ws = new WebSocketClient("wss://ws.example.com/echo");
    ws.onopen = function() {
      connected = true;
      popup.notify("Connected", 3);
    };
    ws.oninput = function(event) {
      popup.notify("Received: " + event.data, 3);
    };
    ws.onclose = function() {
      connected = false;
      ws = null;
      popup.notify("Connection closed", 3);
    };
  });

  page.appendAction("Send Test Message", function() {
    if (ws && connected)
      ws.send("Hello from Movian plugin!");
    else
      popup.notify("Not connected", 3);
  });

  page.loading = false;
});

service.create("WebSocket Demo", "example:websocket:", "other", true);
