
// config.js
const TACO_CONFIG = {
  // This is the Web App URL you got from the "Deploy" step.
  // It handles the logging to Google Sheets.
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbyQhXUksvp2o-ODS1sOscCK2Y5DnzxasF4mQyipMRtphpatfc23K226hfoKVUu9tfuc1w/exec",

  // Local Python backend for the ChatBot
  // Use "http://127.0.0.1:5000/chat" for local Python dev
  // Use the SCRIPT_URL above if you want to use the Google Script for chat too
  CHAT_URL: "http://127.0.0.1:5000/chat"
};

// Map LOG_URL to SCRIPT_URL for clarity in the codebase
TACO_CONFIG.LOG_URL = TACO_CONFIG.SCRIPT_URL;
