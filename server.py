"""
Privacy-Preserving Smart Fitting Room & Assistance System
Backend Server & IoT Gateway (Dr. Ambedkar Institute of Technology - 22ECM506)

Key Features:
1. PIR Motion Detection Sensor Integration (ESP32 GPIO 4):
   Rooms start with no occupancy/assistance status until the PIR sensor or customer sends a real update signal.
2. Mobile SMS Alert Gateway:
   Sends SMS notifications to the configured staff mobile number via Fast2SMS, Twilio, or Custom Webhook
   whenever a customer triggers Help or Exchange/Return assistance.
3. Ephemeral Privacy Storage:
   Customer requests exist in volatile memory only and are permanently wiped when marked 'Resolved'.
"""

import base64
import datetime
import http.server
import json
import os
import socket
import socketserver
import urllib.error
import urllib.parse
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", 8000))
ADMIN_PIN = os.environ.get("ADMIN_PIN", "VL_0788")

# Mobile SMS Alert Configuration (Set via Admin Panel PIN: VL_0788, env vars, or defaults below)
# Once 'phone' & 'apiKey' (or 'webhookUrl') are set, every customer request sends an SMS automatically.
SMS_CONFIG = {
    "enabled": True,
    "provider": os.environ.get("SMS_PROVIDER", "fast2sms"),  # 'fast2sms' | 'twilio' | 'textbelt' | 'webhook'
    "phone": os.environ.get("SMS_PHONE", ""),                # e.g. "+919876543210" or "9876543210"
    "apiKey": os.environ.get("SMS_API_KEY", ""),             # Fast2SMS API key, Twilio Auth Token, or Textbelt key
    "twilioSid": os.environ.get("TWILIO_SID", ""),
    "twilioFrom": os.environ.get("TWILIO_FROM", ""),
    "webhookUrl": os.environ.get("SMS_WEBHOOK_URL", "")
}

# In-memory ephemeral system state (No persistent DB to preserve 100% customer privacy)
# Rooms start with status=None and empty requests=[] until sensor/customer signals arrive.
STATE = {
    "rooms": [
        {
            "id": 1,
            "name": "Trial Room 01",
            "status": None,
            "occupiedFrom": None,
            "lastSignalAt": None,
            "elapsedSeconds": 0,
            "pir": {
                "motionDetected": None,
                "inputState": "Awaiting PIR Sensor Signal...",
                "sensorType": "HC-SR501 PIR Motion Sensor",
                "gpioPin": "ESP32 GPIO 13",
                "triggerCount": 0
            }
        },
        {
            "id": 2,
            "name": "Trial Room 02",
            "status": None,
            "occupiedFrom": None,
            "lastSignalAt": None,
            "elapsedSeconds": 0,
            "pir": {
                "motionDetected": None,
                "inputState": "Awaiting PIR Sensor Signal...",
                "sensorType": "HC-SR501 PIR Motion Sensor",
                "gpioPin": "ESP32 GPIO 13",
                "triggerCount": 0
            }
        },
        {
            "id": 3,
            "name": "Trial Room 03",
            "status": None,
            "occupiedFrom": None,
            "lastSignalAt": None,
            "elapsedSeconds": 0,
            "pir": {
                "motionDetected": None,
                "inputState": "Awaiting PIR Sensor Signal...",
                "sensorType": "HC-SR501 PIR Motion Sensor",
                "gpioPin": "ESP32 GPIO 13",
                "triggerCount": 0
            }
        }
    ],
    "requests": [],
    "smsLogs": [],
    "lastEsp32PollAt": None,
    "lastEsp32Path": None
}


def mask_secret(val):
    if not val:
        return ""
    if len(val) <= 4:
        return "*" * len(val)
    return "*" * (len(val) - 4) + val[-4:]


def get_public_sms_config():
    return {
        "enabled": SMS_CONFIG["enabled"],
        "provider": SMS_CONFIG["provider"],
        "phone": SMS_CONFIG["phone"],
        "twilioSid": SMS_CONFIG["twilioSid"],
        "twilioFrom": SMS_CONFIG["twilioFrom"],
        "webhookUrl": SMS_CONFIG["webhookUrl"],
        "hasApiKey": bool(SMS_CONFIG["apiKey"]),
        "maskedApiKey": mask_secret(SMS_CONFIG["apiKey"]),
    }


def dispatch_mobile_sms(message_text, req_id=None, room_name=None):
    """Attempt real SMS delivery via configured gateway and log outcome cleanly."""
    timestamp = datetime.datetime.now().strftime("%I:%M:%S %p")
    phone = (SMS_CONFIG.get("phone") or "").strip()
    provider = SMS_CONFIG.get("provider", "fast2sms")

    if not SMS_CONFIG.get("enabled") or not phone:
        log_entry = {
            "id": f"SMS-{len(STATE['smsLogs']) + 1}",
            "reqId": req_id,
            "room": room_name,
            "time": timestamp,
            "phone": phone or "Not configured",
            "provider": provider,
            "status": "NOT_CONFIGURED",
            "detail": "Enable Mobile SMS and set phone/API key in Admin Panel to send carrier SMS.",
            "preview": message_text,
        }
        STATE["smsLogs"].insert(0, log_entry)
        return log_entry

    try:
        if provider == "fast2sms":
            api_key = SMS_CONFIG.get("apiKey", "").strip()
            if not api_key:
                raise ValueError("Fast2SMS API key is missing")
            digits = "".join(ch for ch in phone if ch.isdigit())
            if digits.startswith("91") and len(digits) == 12:
                digits = digits[2:]
            payload = json.dumps({
                "route": "q",
                "message": message_text,
                "language": "english",
                "flash": 0,
                "numbers": digits,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://www.fast2sms.com/dev/bulkV2",
                data=payload,
                headers={
                    "authorization": api_key,
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                resp_body = resp.read().decode("utf-8", errors="replace")
                log_entry = {
                    "id": f"SMS-{len(STATE['smsLogs']) + 1}",
                    "reqId": req_id,
                    "room": room_name,
                    "time": timestamp,
                    "phone": phone,
                    "provider": "Fast2SMS",
                    "status": "SENT",
                    "detail": f"Delivered to Fast2SMS ({resp.status}): {resp_body[:120]}",
                    "preview": message_text,
                }
        elif provider == "twilio":
            sid = SMS_CONFIG.get("twilioSid", "").strip()
            token = SMS_CONFIG.get("apiKey", "").strip()
            from_num = SMS_CONFIG.get("twilioFrom", "").strip()
            if not (sid and token and from_num):
                raise ValueError("Twilio SID, Auth Token, and From number are required")
            form_data = urllib.parse.urlencode({
                "To": phone,
                "From": from_num,
                "Body": message_text,
            }).encode("utf-8")
            creds = base64.b64encode(f"{sid}:{token}".encode("utf-8")).decode("ascii")
            req = urllib.request.Request(
                f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
                data=form_data,
                headers={
                    "Authorization": f"Basic {creds}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                log_entry = {
                    "id": f"SMS-{len(STATE['smsLogs']) + 1}",
                    "reqId": req_id,
                    "room": room_name,
                    "time": timestamp,
                    "phone": phone,
                    "provider": "Twilio",
                    "status": "SENT",
                    "detail": f"Sent via Twilio SMS API (HTTP {resp.status})",
                    "preview": message_text,
                }
        elif provider == "textbelt":
            api_key = SMS_CONFIG.get("apiKey", "").strip() or "textbelt"
            form_data = urllib.parse.urlencode({
                "phone": phone,
                "message": message_text,
                "key": api_key,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://textbelt.com/text",
                data=form_data,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                resp_body = resp.read().decode("utf-8", errors="replace")
                tb_json = json.loads(resp_body)
                if not tb_json.get("success"):
                    raise ValueError(tb_json.get("error", resp_body[:120]))
                log_entry = {
                    "id": f"SMS-{len(STATE['smsLogs']) + 1}",
                    "reqId": req_id,
                    "room": room_name,
                    "time": timestamp,
                    "phone": phone,
                    "provider": "Textbelt",
                    "status": "SENT",
                    "detail": f"SMS sent via Textbelt (quotaRemaining: {tb_json.get('quotaRemaining')})",
                    "preview": message_text,
                }
        elif provider == "webhook":
            webhook_url = SMS_CONFIG.get("webhookUrl", "").strip()
            if not webhook_url:
                raise ValueError("Webhook URL is missing")
            payload = json.dumps({
                "phone": phone,
                "room": room_name,
                "requestId": req_id,
                "message": message_text,
                "timestamp": timestamp,
            }).encode("utf-8")
            headers = {"Content-Type": "application/json"}
            if SMS_CONFIG.get("apiKey", "").strip():
                headers["Authorization"] = f"Bearer {SMS_CONFIG['apiKey'].strip()}"
            req = urllib.request.Request(webhook_url, data=payload, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=8) as resp:
                log_entry = {
                    "id": f"SMS-{len(STATE['smsLogs']) + 1}",
                    "reqId": req_id,
                    "room": room_name,
                    "time": timestamp,
                    "phone": phone,
                    "provider": "Webhook",
                    "status": "SENT",
                    "detail": f"Webhook triggered (HTTP {resp.status})",
                    "preview": message_text,
                }
        else:
            raise ValueError(f"Unsupported SMS provider: {provider}")
    except Exception as exc:
        log_entry = {
            "id": f"SMS-{len(STATE['smsLogs']) + 1}",
            "reqId": req_id,
            "room": room_name,
            "time": timestamp,
            "phone": phone,
            "provider": provider,
            "status": "FAILED",
            "detail": str(exc),
            "preview": message_text,
        }

    STATE["smsLogs"].insert(0, log_entry)
    STATE["smsLogs"] = STATE["smsLogs"][:25]
    return log_entry


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


SERVER_LAN_URL = f"http://{get_local_ip()}:{PORT}"


class SmartFittingRoomHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def send_json(self, code, data, compact=False):
        body = json.dumps(data, separators=(",", ":")) if compact else json.dumps(data)
        encoded = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(encoded)
        self.wfile.flush()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/state":
            self.send_json(200, {
                "serverVersion": "pir-sms-v2",
                "lanUrl": SERVER_LAN_URL,
                "rooms": STATE["rooms"],
                "requests": STATE["requests"],
                "smsConfig": get_public_sms_config(),
                "smsLogs": STATE["smsLogs"],
                "lastEsp32PollAt": STATE["lastEsp32PollAt"],
                "lastEsp32Path": STATE["lastEsp32Path"],
            })
            return

        if path in ("/api/status", "/api/status/1", "/api/status/room1", "/api/room1/status", "/api/status/2", "/api/status/room2", "/api/status/3", "/api/status/room3"):
            STATE["lastEsp32PollAt"] = datetime.datetime.now().strftime("%I:%M:%S %p")
            STATE["lastEsp32Path"] = self.path
            query = urllib.parse.parse_qs(parsed.query)
            room_param = (query.get("room") or query.get("roomId") or [None])[0]

            if room_param and str(room_param).lower() == "all":
                target_id = None
            elif room_param is not None:
                try:
                    target_id = int(room_param)
                except ValueError:
                    target_id = 1
            elif path.endswith("2"):
                target_id = 2
            elif path.endswith("3"):
                target_id = 3
            else:
                # Default to Trial Room 01 only
                target_id = 1

            def req_matches_room(req_item, rid):
                room_txt = str(req_item.get("room", ""))
                return room_txt == f"Trial Room 0{rid}" or f"0{rid}" in room_txt or room_txt.endswith(str(rid))

            if target_id is None:
                matched_reqs = STATE["requests"]
                has_help = len(matched_reqs) > 0
                room_entries = []
                for r in STATE["rooms"]:
                    room_help = any(req_matches_room(req_item, r["id"]) for req_item in matched_reqs)
                    room_entries.append({
                        "id": r["id"],
                        "name": r["name"],
                        "occupied": r["status"] == "OCCUPIED",
                        "occupancy": r["status"] or "AWAITING",
                        "helpRequested": room_help,
                        "requestStatus": "PENDING" if room_help else "CLEAR",
                    })
                status_payload = {
                    "helpRequested": has_help,
                    "assistance": has_help,
                    "pendingCount": len(matched_reqs),
                    "status": "PENDING" if has_help else "CLEAR",
                    "rooms": room_entries,
                }
            else:
                room_obj = next((r for r in STATE["rooms"] if r["id"] == target_id), STATE["rooms"][0])
                matched_reqs = [r_item for r_item in STATE["requests"] if req_matches_room(r_item, room_obj["id"])]
                has_help = len(matched_reqs) > 0
                status_payload = {
                    "roomId": room_obj["id"],
                    "room": room_obj["name"],
                    "occupied": room_obj["status"] == "OCCUPIED",
                    "occupancy": room_obj["status"] or "AWAITING",
                    "helpRequested": has_help,
                    "assistance": has_help,
                    "pendingCount": len(matched_reqs),
                    "status": "PENDING" if has_help else "CLEAR",
                }

            if has_help:
                status_payload["alert"] = "HELP"
            self.send_json(200, status_payload, compact=True)
            return

        if path == "/" or path.startswith("/room-"):
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else "{}"
        try:
            payload = json.loads(body)
        except Exception:
            payload = {}

        # 1. New Customer Assistance / Exchange-Return Request (+ Mobile SMS Alert)
        if path == "/api/requests":
            req_id = payload.get("id") or f"REQ-{len(STATE['requests']) + 101}"
            room_name = payload.get("room", "Trial Room 01")
            details = payload.get("details", "Customer needs assistance.")
            now_time = datetime.datetime.now().strftime("%I:%M:%S %p")

            req_item = {
                "id": req_id,
                "room": room_name,
                "time": now_time,
                "details": details,
            }
            STATE["requests"].insert(0, req_item)

            sms_msg = f"[Smart Trial Room] ASSISTANCE ALERT ({req_id}) - {room_name}: {details} [{now_time}]"
            sms_result = dispatch_mobile_sms(sms_msg, req_id=req_id, room_name=room_name)

            self.send_json(201, {
                "success": True,
                "request": req_item,
                "sms": sms_result,
            })
            return

        # 2. RESOLVED Action: Permanently wipes customer request & PII from memory
        elif path == "/api/requests/resolve":
            req_id = payload.get("id")
            STATE["requests"] = [r for r in STATE["requests"] if r.get("id") != req_id]
            for log in STATE["smsLogs"]:
                if log.get("reqId") == req_id:
                    log["preview"] = "[Customer request resolved & details purged for privacy]"

            self.send_json(200, {
                "success": True,
                "message": f"Request {req_id} marked as RESOLVED. Customer data purged from storage for privacy.",
                "remaining_requests": STATE["requests"],
                "smsLogs": STATE["smsLogs"],
            })
            return

        # 3. PIR Motion Detection Sensor Update Signal (also aliased at /api/radar-trigger)
        elif path in ("/api/pir-trigger", "/api/radar-trigger"):
            room_id = int(payload.get("roomId", 1))
            now_time = datetime.datetime.now().strftime("%I:%M:%S %p")
            if payload.get("gpioPin") or "ESP32" in (self.headers.get("User-Agent") or ""):
                STATE["lastEsp32PollAt"] = now_time
                STATE["lastEsp32Path"] = self.path
            for r in STATE["rooms"]:
                if r["id"] == room_id:
                    if "motion" in payload:
                        is_motion = bool(payload["motion"])
                    elif "status" in payload:
                        status_upper = str(payload["status"]).upper()
                        if status_upper == "AWAITING":
                            r["status"] = None
                            r["occupiedFrom"] = None
                            r["lastSignalAt"] = None
                            r["elapsedSeconds"] = 0
                            r["pir"] = {
                                "motionDetected": None,
                                "inputState": "Awaiting PIR Sensor Signal...",
                                "sensorType": "HC-SR501 PIR Motion Sensor",
                                "gpioPin": "ESP32 GPIO 13",
                                "triggerCount": 0,
                            }
                            continue
                        is_motion = status_upper in ("OCCUPIED", "HIGH", "MOTION", "DETECTED")
                    else:
                        is_motion = r["status"] != "OCCUPIED"

                    if payload.get("gpioPin"):
                        r["pir"]["gpioPin"] = str(payload["gpioPin"])
                    r["status"] = "OCCUPIED" if is_motion else "UNOCCUPIED"
                    r["lastSignalAt"] = now_time
                    if is_motion:
                        r["occupiedFrom"] = r["occupiedFrom"] or now_time
                        r["elapsedSeconds"] = 0 if r["pir"]["motionDetected"] is not True else r["elapsedSeconds"]
                        r["pir"]["triggerCount"] = r["pir"].get("triggerCount", 0) + 1
                        r["pir"]["motionDetected"] = True
                        r["pir"]["inputState"] = "HIGH (3.3V - Motion Detected)"
                    else:
                        r["occupiedFrom"] = None
                        r["elapsedSeconds"] = 0
                        r["pir"]["motionDetected"] = False
                        r["pir"]["inputState"] = "LOW (0V - No Motion / Clear)"

            self.send_json(200, {"success": True, "rooms": STATE["rooms"]})
            return

        # 4. Admin PIN Verification
        elif path == "/api/admin-login":
            pin = str(payload.get("pin", "")).strip()
            if pin == ADMIN_PIN:
                self.send_json(200, {"success": True, "authenticated": True})
            else:
                self.send_json(401, {"success": False, "error": "Invalid Admin PIN"})
            return

        # 5. Admin SMS Config Update (PIN Verified)
        elif path == "/api/sms-config":
            pin = str(payload.get("pin", "")).strip()
            if pin != ADMIN_PIN:
                self.send_json(401, {"success": False, "error": "Unauthorized"})
                return

            SMS_CONFIG["enabled"] = bool(payload.get("enabled", True))
            SMS_CONFIG["provider"] = str(payload.get("provider", SMS_CONFIG["provider"]))
            SMS_CONFIG["phone"] = str(payload.get("phone", "")).strip()
            SMS_CONFIG["twilioSid"] = str(payload.get("twilioSid", "")).strip()
            SMS_CONFIG["twilioFrom"] = str(payload.get("twilioFrom", "")).strip()
            SMS_CONFIG["webhookUrl"] = str(payload.get("webhookUrl", "")).strip()
            if payload.get("apiKey"):
                SMS_CONFIG["apiKey"] = str(payload.get("apiKey")).strip()

            self.send_json(200, {"success": True, "smsConfig": get_public_sms_config()})
            return

        # 6. Admin Test SMS (PIN Verified)
        elif path == "/api/sms-test":
            pin = str(payload.get("pin", "")).strip()
            if pin != ADMIN_PIN:
                self.send_json(401, {"success": False, "error": "Unauthorized"})
                return
            result = dispatch_mobile_sms(
                "[Smart Trial Room] Test SMS Alert: Mobile notifications are active!",
                req_id="TEST-SMS",
                room_name="Admin Console",
            )
            self.send_json(200, {"success": True, "sms": result, "smsLogs": STATE["smsLogs"]})
            return

        self.send_json(404, {"error": "Not found"})


class ReusableThreadingHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    local_ip = get_local_ip()
    print("=" * 65)
    print("  PRIVACY-PRESERVING SMART FITTING ROOM & ASSISTANCE SYSTEM")
    print("  PIR Motion Detection + Mobile SMS Gateway + Ephemeral Memory")
    print("  ECE Department - Dr. Ambedkar Institute of Technology")
    print("=" * 65)
    print(f"  [+] Serving Directory:   {BASE_DIR}")
    print(f"  [+] Local URL:           http://localhost:{PORT}")
    print(f"  [+] Mobile Wi-Fi URL:    http://{local_ip}:{PORT}")
    print("  [+] Sensor Mode:         HC-SR501 PIR Motion Sensor (Awaiting signal)")
    print("  [+] Ephemeral Storage:   Customer data purged upon RESOLVED")
    print("=" * 65)

    server_address = ("", PORT)
    httpd = ReusableThreadingHTTPServer(server_address, SmartFittingRoomHandler)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server.")
        httpd.server_close()
