# Privacy-Preserving Smart Fitting Room & Assistance System with QR Scanner

**Department of Electronics and Communication Engineering (ECE)**  
**Dr. Ambedkar Institute of Technology, Bengaluru – 560056**  
*Affiliated to Visvesvaraya Technological University (VTU), Belagavi*  
**Subject Code:** 22ECM506 | **V Semester 2026–27**

---

### Submitted By:
- **G. Tejashree** (USN: `1DA24EC036`)
- **Vijayalakshmi. R** (USN: `1DA24EC172`)

**Under the Guidance of:** Prof. Sajidha Thabasum  
**Submitted to:** Mini Project Co-ordinator

---

## 🌟 Executive Summary & Problem Solved

In conventional retail stores, shoppers in changing rooms frequently face frustration when an item doesn't fit:
1. They must get dressed again and leave the room to look for an associate or other sizes.
2. Installing optical cameras in fitting rooms raises **severe privacy, legal, and ethical concerns**.

### Our Proposed Solution:
1. **100% Privacy-Preserving Occupancy Sensing:** Uses a **PIR Motion Detection Sensor (HC-SR501)** on an **ESP32 microcontroller** to detect passive infrared human motion without capturing images.
2. **Bring-Your-Own-Device (BYOD) Mobile Access & 3 Trial Rooms:** Customers can pick **Trial Room 01 / 02 / 03** before choosing Men, Women, or Kids — or scan a room mirror QR code (`?room=X`) to lock directly into their Trial Room's UI.
3. **Exchange & Return Request Tray:** Shoppers pick colors & sizes (`S/M/L/XL`) and tap **Exchange** or **Return** to request associate assistance.
4. **PIN-Protected Admin Dashboard & Mobile SMS Alerts:** Staff counter view (`🔐 Admin Login`, PIN: `VL_0788`) awaits live PIR sensor updates before displaying occupancy, and dispatches both dashboard alerts and Mobile SMS notifications via Fast2SMS, Twilio, or Custom Webhook.

---

## 🚀 How to Run the Project

### Method 1: Instant One-Click Run (Zero Installation)
Double-click **`open_app.bat`** or **`index.html`** to open it in Google Chrome, Microsoft Edge, or Mozilla Firefox!

### Method 2: Multi-Device Wi-Fi Server + Live Mobile SMS + ESP32 PIR Sensor (Recommended)
Run **`run.bat`** or execute:
```bash
python server.py
```
1. The terminal displays your local network address (e.g. `http://192.168.1.15:8000`).
2. Log into **`🔐 Admin Login`** (`VL_0788`) to configure your mobile number & SMS provider (Fast2SMS / Twilio / Webhook) and scan room QR codes from your smartphone.
3. Real ESP32 PIR sensor signals (`POST /api/pir-trigger`) and customer Exchange/Return or Help alerts immediately update the Admin Dashboard and send Mobile SMS alerts!

---

## 📂 Project Directory Structure

```text
mini project/
│
├── index.html                   # Complete React 18 Application (3 Trial Rooms + Exchange/Return + PIR + SMS Admin)
├── server.py                    # Python REST API, PIR Event Receiver & Mobile SMS Gateway
├── README.md                    # Project Documentation & Viva Questions
│
└── hardware/
    └── esp32_pir_sensor.ino     # Arduino C++ sketch for ESP32 & HC-SR501 PIR Motion Detection Sensor
```

---

## 🛠️ System Architecture & Hardware Pinout

```
+-------------------------------------------------------------+
|                     TRIAL ROOM (Room 01)                    |
|                                                             |
|   [ PIR Motion Sensor ] ---> [ ESP32 Microcontroller ]      |
|   (HC-SR501 Infrared)           (Wi-Fi 802.11 b/g/n)        |
|                                            |                |
|   [ Mirror Static QR Code ]                | (HTTP POST)    |
|              |                             v                |
|              v                     +-------------------+    |
|   [ Shopper's Smartphone ]         |  Local Server     |    |
|   (BYOD Web Application) --------> |  (server.py)      |----+
+------------------------------------|                   |
                                     +-------------------+
                                        |             |
                                        v             v
                          +----------------+   +--------------+
                          | Admin Dashboard|   | Mobile SMS   |
                          | (PIN: VL_0788) |   | Staff Alert  |
                          +----------------+   +--------------+
```

### ESP32 Pin Connections:
| Component | Pin on ESP32 | Description |
|---|---|---|
| **PIR Sensor OUT** | `GPIO 4` | Digital infrared motion signal (HIGH = Motion Detected) |
| **Occupied LED (Red)** | `GPIO 18` | Lights up when motion is detected |
| **Available LED (Green)**| `GPIO 19` | Lights up when room is clear |
| **Buzzer** | `GPIO 21` | Beeps on new entry trigger |
| **VCC & GND** | `5V` & `GND` | Power Supply |

---

## 🎯 Viva & Oral Examination Q&A

### Q1: Why use a PIR Motion Detection Sensor instead of optical cameras?
**Answer:** 
- **Cameras** breach privacy in changing areas and raise serious ethical and legal concerns.
- **PIR (Passive Infrared) sensors (HC-SR501)** detect infrared heat radiation changes from human presence using a simple digital signal (`HIGH`/`LOW`) without capturing visual images, ensuring 100% privacy inside the trial room.
- Rooms start in an **"Awaiting PIR Signal"** state until the hardware sensor actually transmits an entry or clear update.

### Q2: How does the QR code identify which fitting room requested assistance?
**Answer:**
Each mirror has a static QR code unique to that room (e.g., `.../?room=1`). When scanned, the React web app reads the room identifier from the URL parameter and attaches it to every request dispatched to the staff dashboard.

### Q3: What color palette was selected for the UI?
**Answer:**
A luxury boutique theme was designed using:
- **Burgundy (`#800020`)**: Represents elegance and luxury fashion.
- **Cream (`#FFFDD0`)**: Warm neutral canvas for high visual comfort.
- **Candy Pink (`#E4717A`)**: Energetic interactive accents and call-to-actions.

