import React from 'react';

export default function CustomerRoomView({ rooms, onSelectRoom }) {
  return (
    <div className="category-wrapper">
      <div className="category-intro" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#800020', marginBottom: '0.5rem' }}>
          Select Your Trial Room
        </h2>
        <p style={{ fontSize: '1rem', color: '#631024' }}>
          Please choose your Trial Room before selecting Men, Women, or Kids
        </p>
      </div>

      <div id="room-select-view" style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap' }}>
        {rooms.map((room) => (
          <div
            key={room.id}
            className="category-card"
            onClick={() => onSelectRoom(room.id)}
            style={{ width: '240px', padding: '2.4rem 1.6rem' }}
          >
            <div className="animated-avatar" style={{ fontSize: '4.5rem' }}>🚪</div>
            <h3>{room.name}</h3>
            <p style={{ marginTop: '8px', fontSize: '0.85rem', opacity: 0.85 }}>
              Tap to enter Trial Room 0{room.id}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
