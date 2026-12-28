/*
  =============================================================================
  DR. AMBEDKAR INSTITUTE OF TECHNOLOGY
  Department of Electronics and Communication Engineering
  V Semester Mini Project (22ECM506)

  Project: Privacy-Preserving Smart Fitting Room & Assistance System with QR Scanner
  Submitted by: G. Tejashree (1DA24EC036), Vijayalakshmi.R (1DA24EC172)
  Guide: Sajidha Thabasum

  Component: ESP32 + PIR Motion Detection Sensor Node (HC-SR501) - Trial Room 01
  =============================================================================
*/

#include <WiFi.h>
#include <HTTPClient.h>

// Wi-Fi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server API Endpoint (Laptop/Server IP address running server.py)
const char* serverUrl = "http://192.168.1.100:8000/api/pir-trigger";

// Pin Configuration
#define PIR_OUT_PIN     4    // Digital OUT pin from HC-SR501 PIR Motion Detection Sensor
#define LED_OCCUPIED    18   // Red LED (Indicates Motion Detected / Occupied)
#define LED_AVAILABLE   19   // Green LED (Indicates No Motion / Vacant)
#define BUZZER_PIN      21   // Optional Buzzer alert

// Trial Room Identification (Change to 1, 2, or 3 per room)
const int ROOM_ID = 1;

// PIR State Tracking (-1 = awaiting initial sensor transition)
int lastPirState = -1;
unsigned long lastMotionMillis = 0;
const unsigned long MOTION_HOLD_MS = 10000; // Keep room marked occupied 10s after last motion pulse

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n--------------------------------------------------");
  Serial.println("  Smart Trial Room PIR Motion Sensor Node Starting");
  Serial.println("--------------------------------------------------");

  pinMode(PIR_OUT_PIN, INPUT);
  pinMode(LED_OCCUPIED, OUTPUT);
  pinMode(LED_AVAILABLE, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  // LEDs remain OFF until initial PIR baseline signal is read
  digitalWrite(LED_OCCUPIED, LOW);
  digitalWrite(LED_AVAILABLE, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  // Connect to Wi-Fi
  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);

  int wifiAttempts = 0;
  while (WiFi.status() != WL_CONNECTED && wifiAttempts < 20) {
    delay(500);
    Serial.print(".");
    wifiAttempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[+] Wi-Fi Connected Successfully!");
    Serial.print("[+] Node IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[!] Wi-Fi Connection Timeout. Running in local PIR mode.");
  }

  Serial.println("[*] Calibrating HC-SR501 PIR sensor (5s warm-up)...");
  delay(5000);
  Serial.println("[+] PIR Motion Sensor Ready. Waiting for motion signal...");
}

void loop() {
  int pirReading = digitalRead(PIR_OUT_PIN);
  unsigned long now = millis();

  if (pirReading == HIGH) {
    lastMotionMillis = now;
    if (lastPirState != 1) {
      lastPirState = 1;
      Serial.println("\n[PIR EVENT] Motion Detected inside Trial Room (GPIO 4 HIGH)!");
      digitalWrite(LED_OCCUPIED, HIGH);
      digitalWrite(LED_AVAILABLE, LOW);

      // Short confirmation beep
      digitalWrite(BUZZER_PIN, HIGH);
      delay(100);
      digitalWrite(BUZZER_PIN, LOW);

      sendPirUpdate(ROOM_ID, true, "OCCUPIED");
    }
  } else {
    // Only mark vacant once the hold timeout passes with zero motion
    if (lastPirState == -1 || (lastPirState == 1 && (now - lastMotionMillis) > MOTION_HOLD_MS)) {
      lastPirState = 0;
      Serial.println("\n[PIR EVENT] No Motion Detected (GPIO 4 LOW). Status: UNOCCUPIED.");
      digitalWrite(LED_OCCUPIED, LOW);
      digitalWrite(LED_AVAILABLE, HIGH);

      sendPirUpdate(ROOM_ID, false, "UNOCCUPIED");
    }
  }

  delay(200);
}

// Function to send PIR sensor HTTP POST update to server.py
void sendPirUpdate(int roomId, bool motionDetected, String status) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{\"roomId\":" + String(roomId) +
                         ",\"motion\":" + String(motionDetected ? "true" : "false") +
                         ",\"status\":\"" + status + "\"}";
    Serial.print("[HTTP POST] Sending PIR payload: ");
    Serial.println(jsonPayload);

    int httpResponseCode = http.POST(jsonPayload);
    if (httpResponseCode > 0) {
      Serial.print("[HTTP] Server Response Code: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("[HTTP] POST Error: ");
      Serial.println(http.errorToString(httpResponseCode).c_str());
    }
    http.end();
  }
}

