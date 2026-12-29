import React from 'react';

export default function FrontDeskView({
  rooms,
  pirTelemetry,
  assistanceRequests,
  smsConfig,
  smsLogs,
  onPirSignal,
  onResolveRequest,
  onUpdateSmsConfig,
  onSendTestSms,
  onReturnToCustomer
}) {
  return (
    <div className="frontdesk-container">
      <div className="frontdesk-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #E4717A', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.7rem', color: '#800020' }}>
            Admin Dashboard: PIR Sensor Telemetry & SMS Alerts
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>
            Internal staff monitor: Live HC-SR501 PIR motion detection inputs and mobile SMS dispatch.
          </p>
        </div>

        <button className="back-btn" onClick={onReturnToCustomer}>
          Lock & Exit Admin ➔
        </button>
      </div>

      <h3 style={{ color: '#800020', marginBottom: '0.8rem' }}>
        Trial Rooms Occupancy Status (PIR Motion Detection Sensor)
      </h3>

      <div className="occupancy-badges-row">
        {rooms.map((room) => (
          <div
            key={room.id}
            className={`room-occupancy-card ${room.status === 'OCCUPIED' ? 'occupied' : (room.status === 'UNOCCUPIED' ? 'unoccupied' : '')}`}
          >
            <h4>{room.name}</h4>
            <div className={`occupancy-pill ${room.status === 'OCCUPIED' ? 'pill-occupied' : (room.status === 'UNOCCUPIED' ? 'pill-unoccupied' : '')}`}>
              {room.status === 'OCCUPIED'
                ? '🔴 OCCUPIED'
                : room.status === 'UNOCCUPIED'
                  ? '🟢 VACANT'
                  : '⏳ AWAITING SIGNAL'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '4px' }}>
              {room.status === null
                ? 'Waiting for PIR hardware update...'
                : room.status === 'OCCUPIED'
                  ? `Motion Detected From: ${room.occupiedFrom || 'Just now'}`
                  : `Last Updated: ${room.lastSignalAt || 'Just now'}`}
            </div>
            <div style={{ display: 'flex', gap: '6px', marginTop: '8px', justifyContent: 'center' }}>
              <button className="sensor-btn" onClick={() => onPirSignal(room.id, true)}>
                PIR Motion (HIGH)
              </button>
              <button className="sensor-btn" style={{ background: '#16a34a' }} onClick={() => onPirSignal(room.id, false)}>
                Zone Clear (LOW)
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* PIR MOTION SENSOR INPUT & OUTPUT TELEMETRY GRID */}
      <div className="hardware-grid">
        <div className="hardware-card">
          <h3>📡 PIR Motion Detection Sensor: INPUTS</h3>
          <div className="telemetry-row">
            <span className="telemetry-label">Sensor Technology:</span>
            <span className="telemetry-val">HC-SR501 Passive Infrared (PIR)</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Privacy Mode:</span>
            <span className="telemetry-val" style={{ color: '#16a34a' }}>100% Non-Optical (Zero Camera)</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Motion Detection (Room 01):</span>
            <span className="telemetry-val">{pirTelemetry.motionLabel}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Trigger Count:</span>
            <span className="telemetry-val">{pirTelemetry.triggerCount}</span>
          </div>
        </div>

        <div className="hardware-card">
          <h3>⚡ Microcontroller & Actuators: OUTPUTS</h3>
          <div className="telemetry-row">
            <span className="telemetry-label">ESP32 GPIO 13 (PIR OUT Pin):</span>
            <span className="telemetry-val">{pirTelemetry.esp32Gpio13}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Red LED (Pin 26 - Occupied):</span>
            <span className="telemetry-val">{pirTelemetry.occupiedLedPin26}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Green LED (Pin 25 - Vacant):</span>
            <span className="telemetry-val">{pirTelemetry.availableLedPin25}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Blue LED (Pin 27 - Assistance):</span>
            <span className="telemetry-val">{pirTelemetry.assistanceLedPin27}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-label">Network Transport:</span>
            <span className="telemetry-val">HTTP REST / Wi-Fi 802.11n</span>
          </div>
        </div>
      </div>

      {/* Customer Assistance Requests Queue */}
      <h3 style={{ color: '#800020', marginBottom: '0.8rem' }}>
        Live Assistance & Exchange / Return Queue
      </h3>

      {assistanceRequests.length === 0 ? (
        <p style={{ color: 'gray', fontStyle: 'italic' }}>
          No assistance required yet. Waiting for customer Help or Exchange / Return alerts.
        </p>
      ) : (
        <table className="requests-table">
          <thead>
            <tr>
              <th>Req ID</th>
              <th>Room</th>
              <th>Time</th>
              <th>Request Details</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {assistanceRequests.map(req => (
              <tr key={req.id}>
                <td><strong>{req.id}</strong></td>
                <td>{req.room}</td>
                <td>{req.time}</td>
                <td>{req.detail}</td>
                <td>
                  <button className="btn-resolve" onClick={() => onResolveRequest(req.id)}>
                    Resolved ✓
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Mobile SMS Alert Config */}
      <div style={{ marginTop: '1.8rem', padding: '1rem', background: '#fffbeb', borderRadius: '10px', border: '1.5px solid #E4717A' }}>
        <h3 style={{ color: '#800020', marginBottom: '0.6rem' }}>📱 Mobile SMS Alert Configuration</h3>
        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={smsConfig.provider}
            onChange={(e) => onUpdateSmsConfig({ provider: e.target.value })}
            style={{ padding: '0.45rem', borderRadius: '6px' }}
          >
            <option value="fast2sms">Fast2SMS (India)</option>
            <option value="twilio">Twilio SMS API</option>
            <option value="webhook">Custom Webhook</option>
          </select>
          <input
            type="tel"
            placeholder="+91 9876543210"
            value={smsConfig.phone}
            onChange={(e) => onUpdateSmsConfig({ phone: e.target.value })}
            style={{ padding: '0.45rem', borderRadius: '6px' }}
          />
          <input
            type="password"
            placeholder="API Key / Webhook URL"
            value={smsConfig.apiKey}
            onChange={(e) => onUpdateSmsConfig({ apiKey: e.target.value })}
            style={{ padding: '0.45rem', borderRadius: '6px' }}
          />
          <button className="btn-resolve" onClick={onSendTestSms}>
            Send Test SMS
          </button>
        </div>
        {smsLogs.length > 0 && (
          <div style={{ marginTop: '0.8rem', fontSize: '0.82rem' }}>
            {smsLogs.map(log => (
              <div key={log.id} style={{ padding: '4px 0', borderBottom: '1px solid #eee' }}>
                <strong>{log.id}</strong> [{log.status}] → {log.phone}: {log.preview}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
