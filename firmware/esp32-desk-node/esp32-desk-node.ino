#include <HTTPClient.h>
#include <WiFi.h>

// Replace these before uploading to the ESP32.
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* API_BASE_URL = "http://192.168.1.50:4000";
const char* DESK_ID = "F5-509";

const int SENSOR_PIN = 27;
const int RED_PIN = 25;
const int GREEN_PIN = 26;
const int BLUE_PIN = 33;
const bool SENSOR_ACTIVE_LOW = true;

bool lastOccupied = false;
unsigned long lastSendAt = 0;
const unsigned long SEND_INTERVAL_MS = 2500;

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR_PIN, INPUT);
  pinMode(RED_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(BLUE_PIN, OUTPUT);

  setLed("blue");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("Connected. ESP32 IP: ");
  Serial.println(WiFi.localIP());
  setLed("green");
}

void loop() {
  bool occupied = readOccupied();
  unsigned long now = millis();

  if (occupied != lastOccupied || now - lastSendAt > SEND_INTERVAL_MS) {
    sendOccupancy(occupied);
    lastOccupied = occupied;
    lastSendAt = now;
  }

  delay(120);
}

bool readOccupied() {
  int value = digitalRead(SENSOR_PIN);
  return SENSOR_ACTIVE_LOW ? value == LOW : value == HIGH;
}

void sendOccupancy(bool occupied) {
  if (WiFi.status() != WL_CONNECTED) {
    setLed("purple");
    return;
  }

  HTTPClient http;
  String url = String(API_BASE_URL) + "/api/desks/" + DESK_ID + "/sensor";
  String body = String("{\"occupied\":") + (occupied ? "true" : "false") + "}";
no
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  int statusCode = http.POST(body);
  String response = http.getString();
  http.end();

  Serial.print("POST ");
  Serial.print(url);
  Serial.print(" -> ");
  Serial.println(statusCode);

  if (statusCode >= 200 && statusCode < 300) {
    setLedFromResponse(response);
  } else {
    setLed("purple");
  }
}

void setLedFromResponse(String response) {
  if (response.indexOf("\"ledStatus\":\"green\"") > -1) setLed("green");
  else if (response.indexOf("\"ledStatus\":\"blue\"") > -1) setLed("blue");
  else if (response.indexOf("\"ledStatus\":\"red\"") > -1) setLed("red");
  else if (response.indexOf("\"ledStatus\":\"purple\"") > -1) setLed("purple");
}

void setLed(String color) {
  bool red = color == "red" || color == "purple";
  bool green = color == "green";
  bool blue = color == "blue" || color == "purple";

  digitalWrite(RED_PIN, red ? HIGH : LOW);
  digitalWrite(GREEN_PIN, green ? HIGH : LOW);
  digitalWrite(BLUE_PIN, blue ? HIGH : LOW);
}
