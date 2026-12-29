import React, { useState, useEffect } from 'react';
import CustomerRoomView from './components/CustomerRoomView';
import CustomerCategoryView from './components/CustomerCategoryView';
import CustomerStoreView from './components/CustomerStoreView';
import FrontDeskView from './components/FrontDeskView';

const ADMIN_PIN = 'VL_0788';

export default function App() {
  const [currentView, setCurrentView] = useState('room'); // 'room', 'category', 'store', 'frontdesk'
  const [assignedRoom, setAssignedRoom] = useState(null);
  const [isCustomerQrMode, setIsCustomerQrMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [trialRoom, setTrialRoom] = useState([]);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '' });

  // Admin PIN Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminPinModalOpen, setIsAdminPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Mobile SMS Alert Configuration & Log
  const [smsConfig, setSmsConfig] = useState({ enabled: false, provider: 'fast2sms', phone: '', apiKey: '' });
  const [smsLogs, setSmsLogs] = useState([]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('room');
      if (r && [1, 2, 3].includes(Number(r))) {
        setAssignedRoom(Number(r));
        setIsCustomerQrMode(true);
        setCurrentView('category');
      }
    } catch (e) {}
  }, []);

  // Trial Rooms start with null status until PIR sensor sends update signal
  const [rooms, setRooms] = useState([
    { id: 1, name: 'Trial Room 01', status: null, occupiedFrom: null, lastSignalAt: null, triggerCount: 0 },
    { id: 2, name: 'Trial Room 02', status: null, occupiedFrom: null, lastSignalAt: null, triggerCount: 0 },
    { id: 3, name: 'Trial Room 03', status: null, occupiedFrom: null, lastSignalAt: null, triggerCount: 0 }
  ]);

  // Empty requests queue until real Help / Exchange / Return alert arrives
  const [assistanceRequests, setAssistanceRequests] = useState([]);

  const room1 = rooms[0];
  const pirTelemetry = {
    motionLabel: room1.status === 'OCCUPIED' ? 'MOTION DETECTED' : (room1.status === 'UNOCCUPIED' ? 'NO MOTION (CLEAR)' : 'Awaiting PIR Signal...'),
    triggerCount: room1.triggerCount || 0,
    esp32Gpio13: room1.status === 'OCCUPIED' ? 'HIGH (3.3V)' : (room1.status === 'UNOCCUPIED' ? 'LOW (0V)' : 'AWAITING UPDATE'),
    occupiedLedPin26: room1.status === 'OCCUPIED' ? 'ON (RED)' : 'OFF',
    availableLedPin25: room1.status === 'UNOCCUPIED' ? 'ON (GREEN)' : 'OFF',
    assistanceLedPin27: assistanceRequests.length > 0 ? 'ON (BLUE)' : 'OFF'
  };

  const showNotice = (title, message) => {
    setModal({ isOpen: true, title, message });
  };

  const closeNotice = () => {
    setModal({ isOpen: false, title: '', message: '' });
  };

  const handleSelectRoom = (roomId) => {
    if (assignedRoom && assignedRoom !== roomId) {
      setTrialRoom([]);
    }
    setAssignedRoom(roomId);
    setCurrentView('category');
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setCurrentView('store');
  };

  const dispatchWithSms = (roomNum, detail) => {
    const id = 'REQ-' + Math.floor(100 + Math.random() * 900);
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const roomName = `Trial Room 0${roomNum}`;
    setAssistanceRequests(prev => [{ id, room: roomName, time, detail, status: 'PENDING' }, ...prev]);
    setSmsLogs(prev => [{
      id: 'SMS-' + (prev.length + 1),
      reqId: id,
      phone: smsConfig.phone || 'Not configured',
      status: smsConfig.phone ? 'QUEUED' : 'NOT_CONFIGURED',
      preview: `[Smart Trial Room] ALERT (${id}) - ${roomName}: ${detail}`
    }, ...prev]);
  };

  const handleTopRightHelp = () => {
    if (!assignedRoom) {
      showNotice(
        'Select Trial Room First',
        'Please select Trial Room 01, 02, or 03 first so our store associate knows where to assist you.'
      );
      return;
    }
    dispatchWithSms(assignedRoom, `Customer pressed Help button inside Trial Room 0${assignedRoom}.`);
    showNotice(
      'Help Request Dispatched 🛎️',
      `Assistance request sent to Admin Desk${smsConfig.phone ? ` & mobile SMS queued for ${smsConfig.phone}` : ''} for Trial Room 0${assignedRoom}.`
    );
  };

  const handleOpenAdminLogin = () => {
    setPinInput('');
    setPinError('');
    setIsAdminPinModalOpen(true);
  };

  const handleAdminPinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setIsAdminAuthenticated(true);
      setIsAdminPinModalOpen(false);
      setPinInput('');
      setPinError('');
      setCurrentView('frontdesk');
    } else {
      setPinError('Invalid Admin PIN. Please try again.');
    }
  };

  const handleExitAdmin = () => {
    setIsAdminAuthenticated(false);
    setCurrentView(isCustomerQrMode ? 'category' : 'room');
  };

  const handleAddRequestItem = (item, size, color, actionType) => {
    if (trialRoom.length >= 5) {
      showNotice('Request Limit Reached', 'You can only add up to 5 Exchange/Return items at a time.');
      return;
    }

    const newItem = {
      cartId: Date.now() + Math.random(),
      actionType,
      name: `${item.name} (${item.variety})`,
      icon: item.icon,
      price: item.price,
      size,
      color
    };

    setTrialRoom(prev => [...prev, newItem]);
    showNotice(`Added for ${actionType}!`, `${newItem.name} [Size: ${size}] added for ${actionType}.`);
  };

  const handleRemoveFromTrial = (cartId) => {
    setTrialRoom(prev => prev.filter(i => i.cartId !== cartId));
  };

  const handleRequestAssociate = () => {
    if (trialRoom.length === 0) {
      showNotice('Request Tray Empty', 'Please tap Exchange or Return on an item first.');
      return;
    }

    const activeRoom = assignedRoom || 1;
    const itemsSummary = trialRoom.map(i => `[${i.actionType.toUpperCase()}] ${i.name} (Size: ${i.size})`).join(' | ');
    dispatchWithSms(activeRoom, `Exchange / Return Request: ${itemsSummary}`);
    setTrialRoom([]);
    showNotice(
      'Request Dispatched! 🛎️',
      `Your Exchange/Return request has been sent to the Admin Dashboard${smsConfig.phone ? ` and SMS alert triggered for ${smsConfig.phone}` : ''} for Trial Room 0${activeRoom}.`
    );
  };

  const handlePirSignal = (roomId, isMotion) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setRooms(prev => prev.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        status: isMotion ? 'OCCUPIED' : 'UNOCCUPIED',
        occupiedFrom: isMotion ? (r.occupiedFrom || nowTime) : null,
        lastSignalAt: nowTime,
        triggerCount: isMotion ? (r.triggerCount || 0) + 1 : (r.triggerCount || 0)
      };
    }));
  };

  const handleResolveRequest = (reqId) => {
    setAssistanceRequests(prev => prev.filter(r => r.id !== reqId));
  };

  const handleUpdateSmsConfig = (patch) => {
    setSmsConfig(prev => ({ ...prev, ...patch }));
  };

  const handleSendTestSms = () => {
    showNotice('SMS Gateway Preview', `Use python server.py / index.html Admin Panel to dispatch carrier SMS to ${smsConfig.phone || '(enter phone number)'}.`);
  };

  return (
    <div>
      <header>
        <div style={{ minWidth: '150px' }}>
          {currentView === 'category' && !isCustomerQrMode && (
            <button className="back-btn" onClick={() => setCurrentView('room')}>
              ← Rooms
            </button>
          )}
          {currentView === 'store' && (
            <button className="back-btn" onClick={() => setCurrentView('category')}>
              ← Back
            </button>
          )}
          {currentView === 'frontdesk' && isAdminAuthenticated && (
            <button className="back-btn" onClick={handleExitAdmin}>
              ← Lock & Exit Admin
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center' }}>
          <h1>Virtual Clothing Store & Trial Room</h1>
          <div style={{ fontSize: '0.8rem', opacity: 0.85, marginTop: '2px' }}>
            Privacy-Preserving Smart Fitting Room System • ECE Dept Mini Project
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {assignedRoom && currentView !== 'room' && currentView !== 'frontdesk' && (
            <div className="room-tag">
              <span>📍 Trial Room 0{assignedRoom}</span>
            </div>
          )}

          {currentView !== 'frontdesk' && (
            <>
              <button className="help-frontdesk-btn" onClick={handleTopRightHelp}>
                <span>🛎️ Help</span>
              </button>

              {!isCustomerQrMode && (
                <button className="help-frontdesk-btn" onClick={handleOpenAdminLogin}>
                  <span>🔐 Admin Login</span>
                  {assistanceRequests.length > 0 && (
                    <span className="help-badge">{assistanceRequests.length}</span>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </header>

      <div className="container">
        {currentView === 'room' && (
          <CustomerRoomView rooms={rooms} onSelectRoom={handleSelectRoom} />
        )}

        {currentView === 'category' && (
          <CustomerCategoryView onSelectCategory={handleSelectCategory} />
        )}

        {currentView === 'store' && (
          <CustomerStoreView
            category={selectedCategory}
            assignedRoom={assignedRoom}
            trialRoom={trialRoom}
            onAddRequestItem={handleAddRequestItem}
            onRemoveFromTrial={handleRemoveFromTrial}
            onRequestAssociate={handleRequestAssociate}
          />
        )}

        {currentView === 'frontdesk' && isAdminAuthenticated && (
          <FrontDeskView
            rooms={rooms}
            pirTelemetry={pirTelemetry}
            assistanceRequests={assistanceRequests}
            smsConfig={smsConfig}
            smsLogs={smsLogs}
            onPirSignal={handlePirSignal}
            onResolveRequest={handleResolveRequest}
            onUpdateSmsConfig={handleUpdateSmsConfig}
            onSendTestSms={handleSendTestSms}
            onReturnToCustomer={handleExitAdmin}
          />
        )}
      </div>

      {modal.isOpen && (
        <div className="modal-overlay" onClick={closeNotice}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#800020', margin: '0 0 10px 0', fontSize: '1.3rem' }}>
              {modal.title}
            </h3>
            <p style={{ color: '#444', lineHeight: '1.5' }}>
              {modal.message}
            </p>
            <button className="modal-btn" onClick={closeNotice}>
              OK
            </button>
          </div>
        </div>
      )}

      {isAdminPinModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAdminPinModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#800020', margin: '0 0 10px 0', fontSize: '1.3rem' }}>
              🔐 Admin Login Required
            </h3>
            <p style={{ color: '#444', lineHeight: '1.5', fontSize: '0.9rem' }}>
              Enter Admin PIN to access PIR Sensor Telemetry, Staff Requests & Mobile SMS Alerts:
            </p>
            <form onSubmit={handleAdminPinSubmit}>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder="Enter Admin PIN"
                autoFocus
                style={{ width: '100%', padding: '0.6rem', marginTop: '0.8rem', borderRadius: '6px', border: '1.5px solid #E4717A', textAlign: 'center', fontWeight: 'bold' }}
              />
              {pinError && <p style={{ color: '#dc2626', fontSize: '0.85rem', marginTop: '0.5rem' }}>{pinError}</p>}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', marginTop: '1.2rem' }}>
                <button type="button" className="modal-btn" style={{ background: '#888' }} onClick={() => setIsAdminPinModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn">
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer>
        <div><strong>Dr. Ambedkar Institute of Technology</strong> • Department of Electronics and Communication Engineering</div>
        <div style={{ marginTop: '5px', opacity: 0.85 }}>
          Mini Project (22ECM506): Privacy-Preserving Smart Fitting Room & Assistance System with QR Scanner
        </div>
        <div style={{ marginTop: '5px', fontSize: '0.78rem', opacity: 0.75 }}>
          Submitted by: G. Tejashree (1DA24EC036), Vijayalakshmi.R (1DA24EC172) | Guide: Sajidha Thabasum
        </div>
      </footer>
    </div>
  );
}
