/**
 * OAuth Authentication Example
 * 
 * Demonstrates OAuth 2.0 flow with external API.
 * Stores access and refresh tokens in the plugin store (plain-text JSON, not encrypted).
 */

var store = require('movian/store');
var settings = require('movian/settings');
var popup = require('movian/popup');

// Storage for tokens
var authStore = store.create("oauth_tokens");
var ACCESS_TOKEN = authStore.access_token;
var pendingCode = "";

// Settings with auth action
var s = new settings.globalSettings("examples.oauth", "OAuth Demo", null, "OAuth 2.0 authentication flow");

s.createAction("auth", ACCESS_TOKEN ? "Re-authenticate" : "Authenticate with Service", function() {
  // Step 1: Open browser for user to authorize
  var webpopup = require('native/popup');
  
  // Construct OAuth URL
  var clientId = "your-client-id";
  var redirectUri = "http://localhost:8080/callback";
  var authUrl = "https://api.example.com/oauth/authorize?client_id=" + clientId + "&redirect_uri=" + encodeURIComponent(redirectUri) + "&response_type=code";
  
  // Open web popup and trap the redirect URL prefix.
  var result = webpopup.webpopup(authUrl, "Authenticate", redirectUri);
  if (result.result !== "trapped") {
    if (result.result === "unsupported")
      popup.notify("Web popup unavailable; enter the code and select Exchange Authorization Code.", 5);
    console.log("Authorization not completed: " + result.result);
    return;
  }

  // Step 2: Exchange the trapped authorization code for a token.
  var code = result.args.code;
  if (code)
    exchangeCodeForToken(code);
});

s.createString("authorization_code", "Authorization code", "", function(value) {
  pendingCode = value;
});

s.createAction("exchange_code", "Exchange Authorization Code", function() {
  if (!pendingCode) {
    popup.notify("Enter an authorization code first.", 3);
    return;
  }
  exchangeCodeForToken(pendingCode);
});

// Helper: exchange code for access token
function exchangeCodeForToken(code) {
  var http = require('movian/http');
  
  var response = http.request("https://api.example.com/oauth/token", {
    method: "POST",
    postdata: {
      grant_type: "authorization_code",
      code: code,
      client_id: "your-client-id",
      client_secret: "your-client-secret",
      redirect_uri: "http://localhost:8080/callback"
    }
  });
  
  var data = JSON.parse(response.toString());
  ACCESS_TOKEN = data.access_token;
  authStore.access_token = ACCESS_TOKEN;
  authStore.refresh_token = data.refresh_token;
  
  console.log("Authenticated! Token saved.");
}

// Authenticated API request
function apiRequest(endpoint) {
  var http = require('movian/http');
  
  return http.request("https://api.example.com" + endpoint, {
    headers: {
      "Authorization": "Bearer " + ACCESS_TOKEN
    }
  });
}
