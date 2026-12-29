/*
  =============================================================================
  DR. AMBEDKAR INSTITUTE OF TECHNOLOGY
  Department of Electronics and Communication Engineering
  V Semester Mini Project (22ECM506)

  Project: Privacy-Preserving Smart Fitting Room & Assistance System with QR Scanner
  Submitted by: G. Tejashree (1DA24EC036), Vijayalakshmi.R (1DA24EC172)
  Guide: Sajidha Thabasum

  Component: ESP32 + PIR Motion Sensor + Status LEDs (Render HTTPS Integration)
  =============================================================================
*/

#include <WiFi.h>
#include <WiFiClientSecure.h>

// -------- 1. WI-FI CREDENTIALS --------
const char* ssid     = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// -------- 2. YOUR RENDER SERVER DETAILS --------
// IMPORTANT: Copy the exact domain from your Render Dashboard (or Admin Panel -> "API Host")
// Example: "smart-trial-room.onrender.com" (NO "https://" and NO trailing "/")
const char* host       = "smart-trial-room-app.onrender.com";
const char* statusPath = "/api/status";       // Use "/api/status?room=1" for Room 1 only
const char* pirPath    = "/api/pir-trigger";  // Uploads PIR status to Admin Dashboard
const int   httpsPort  = 443;
const int   ROOM_ID    = 1;

// -------- 3. PIN DEFINITIONS --------
const int PIR_PIN       = 13; // PIR Motion Sensor OUT
const int GREEN_LED_PIN = 25; // Vacant LED
const int RED_LED_PIN   = 26; // Occupied LED
const int BLUE_LED_PIN  = 27; // Assistance Requested LED

// -------- 4. TIMING & STATE VARIABLES --------
bool isOccupied = false;
unsigned long lastMotionTime = 0;
const unsigned long VACANT_TIMEOUT = 15000; // 15 seconds

unsigned long lastPollTime = 0;
const unsigned long POLL_INTERVAL = 3000;   // Check website every 3 seconds

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(PIR_PIN, INPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(BLUE_LED_PIN, OUTPUT);

  // Start as Vacant (Green ON)
  digitalWrite(GREEN_LED_PIN, HIGH);
  digitalWrite(RED_LED_PIN, LOW);
  digitalWrite(BLUE_LED_PIN, LOW);

  Serial.print("Connecting to Wi-Fi");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi Connected! ESP32 IP: " + WiFi.localIP().toString());
  Serial.println("Target Render API: https://" + String(host) + String(statusPath));
}

// -------- SEND PIR MOTION UPDATE TO RENDER --------
void sendPirToServer(int roomId, bool occupied) {
  if (WiFi.status() != WL_CONNECTED) return;

  WiFiClientSecure client;
  client.setInsecure();
  client.setHandshakeTimeout(20);
  client.setTimeout(20);

  if (!client.connect(host, httpsPort)) {
    Serial.println("[PIR] TLS connect failed to Render host: " + String(host));
    return;
  }

  String body = "{\"roomId\":" + String(roomId) +
                ",\"motion\":" + String(occupied ? "true" : "false") +
                ",\"status\":\"" + String(occupied ? "OCCUPIED" : "UNOCCUPIED") + "\"" +
                ",\"gpioPin\":\"ESP32 GPIO 13\"}";

  client.print(String("POST ") + pirPath + " HTTP/1.1\r\n" +
               "Host: " + host + "\r\n" +
               "User-Agent: ESP32-SmartTrialRoom/1.0\r\n" +
               "Accept: application/json\r\n" +
               "Accept-Encoding: identity\r\n" +
               "Content-Type: application/json\r\n" +
               "Content-Length: " + String(body.length()) + "\r\n" +
               "Connection: close\r\n\r\n" +
               body);
  client.flush();

  unsigned long startWait = millis();
  while ((client.connected() || client.available()) && (millis() - startWait < 5000)) {
    while (client.available()) {
      client.read();
    }
    delay(10);
  }
  client.stop();
  Serial.println(occupied ? "[WEB] Sent PIR OCCUPIED" : "[WEB] Sent PIR UNOCCUPIED");
}

// -------- FETCH ASSISTANCE STATUS WITHOUT HTTPClient --------
void checkWebAssistance() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WEB] Wi-Fi disconnected!");
    return;
  }

  WiFiClientSecure client;
  client.setInsecure();           // Skip SSL certificate check
  client.setHandshakeTimeout(20); // Allow slow TLS handshake on mobile hotspots
  client.setTimeout(20);          // 20s stream timeout

  Serial.println("[WEB] Polling https://" + String(host) + String(statusPath));
  if (!client.connect(host, httpsPort)) {
    Serial.println("[WEB] Connection to Render failed! Check host URL or Wi-Fi internet.");
    return;
  }

  // Include User-Agent & Accept-Encoding: identity so Cloudflare/Render proxy responds immediately
  client.print(String("GET ") + statusPath + " HTTP/1.1\r\n" +
               "Host: " + host + "\r\n" +
               "User-Agent: ESP32-SmartTrialRoom/1.0\r\n" +
               "Accept: application/json\r\n" +
               "Accept-Encoding: identity\r\n" +
               "Connection: close\r\n\r\n");
  client.flush();

  // Wait up to 20 seconds (covers Render free-tier cold start wake-up)
  unsigned long timeout = millis();
  while (client.available() == 0) {
    if (!client.connected() && client.available() == 0) {
      Serial.println("[WEB] Server closed connection before sending data.");
      client.stop();
      return;
    }
    if (millis() - timeout > 20000) {
      Serial.println("[WEB] Timeout (20s) waiting for Render response");
      client.stop();
      return;
    }
    delay(20);
  }

  // Read FULL response headers + JSON body cleanly as chars (NOT integer byte codes!)
  String payload = "";
  unsigned long readStart = millis();
  while ((client.connected() || client.available()) && (millis() - readStart < 5000)) {
    while (client.available()) {
      char c = (char)client.read();
      payload += c;
    }
    delay(10);
  }
  client.stop();

  Serial.println("[WEB] Response received:");
  Serial.println(payload);

  // Turn Blue LED ON or OFF based on server response
  if (payload.indexOf("\"helpRequested\":true") >= 0 ||
      payload.indexOf("\"assistance\":true") >= 0 ||
      payload.indexOf("\"status\":\"PENDING\"") >= 0 ||
      payload.indexOf("\"alert\":\"HELP\"") >= 0) {
    digitalWrite(BLUE_LED_PIN, HIGH);
    Serial.println("[LED] Blue LED ON (Assistance Requested)");
  } else {
    digitalWrite(BLUE_LED_PIN, LOW);
    Serial.println("[LED] Blue LED OFF (No Request)");
  }
}

void loop() {
  // 1. Local PIR Occupancy Detection + Upload to Render
  int motion = digitalRead(PIR_PIN);
  if (motion == HIGH) {
    lastMotionTime = millis();
    if (!isOccupied) {
      isOccupied = true;
      digitalWrite(GREEN_LED_PIN, LOW);
      digitalWrite(RED_LED_PIN, HIGH);
      Serial.println("[PIR] Room Status: OCCUPIED");
      sendPirToServer(ROOM_ID, true);
    }
  } else if (isOccupied && (millis() - lastMotionTime > VACANT_TIMEOUT)) {
    isOccupied = false;
    digitalWrite(GREEN_LED_PIN, HIGH);
    digitalWrite(RED_LED_PIN, LOW);
    Serial.println("[PIR] Room Status: VACANT");
    sendPirToServer(ROOM_ID, false);
  }

  // 2. Poll Render Website Every 3 Seconds
  if (millis() - lastPollTime >= POLL_INTERVAL) {
    lastPollTime = millis();
    checkWebAssistance();
  }
}
