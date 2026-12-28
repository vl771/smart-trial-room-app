import React, { useState } from 'react';
import { CLOTHING_DATA, CLOTHING_TYPES } from '../data/clothingData';

export default function CustomerStoreView({
  category,
  assignedRoom,
  trialRoom,
  onAddRequestItem,
  onRemoveFromTrial,
  onRequestAssociate
}) {
  const [selectedType, setSelectedType] = useState('Topwear');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedColors, setSelectedColors] = useState({});

  const varieties = (CLOTHING_DATA[category] && CLOTHING_DATA[category][selectedType]) || [];

  return (
    <div id="store-view">
      {/* Left Sidebar: 5 Clothing Types */}
      <div className="sidebar">
        <h3>{category}'s Collection</h3>
        {CLOTHING_TYPES.map(type => (
          <button
            key={type}
            className={`clothing-type ${selectedType === type ? 'active' : ''}`}
            onClick={() => setSelectedType(type)}
          >
            <span>{type}</span>
            <span className="type-badge">
              {type === 'Topwear' && '👕'}
              {type === 'Bottomwear' && '👖'}
              {type === 'Outerwear' && '🧥'}
              {type === 'Footwear' && '👞'}
              {type === 'Accessories' && '⌚'}
            </span>
          </button>
        ))}

        <div style={{ marginTop: '1.5rem', background: '#faf7f2', padding: '0.8rem', borderRadius: '8px', fontSize: '0.8rem', color: '#555' }}>
          <strong>ℹ️ Smart Rack:</strong> Exactly 3 varieties available in current fitting room inventory.
        </div>
      </div>

      {/* Main Content: 3 Varieties Grid + Trial Room */}
      <div className="main-content">
        <div className="section-header">
          <h2>{category} ➔ {selectedType}</h2>
          <span className="variety-count">3 Varieties Available</span>
        </div>

        {/* 3 Varieties Grid */}
        <div className="variety-grid">
          {varieties.map((item) => {
            const activeColor = selectedColors[item.id] || item.colors[0];
            const activeSize = selectedSizes[item.id] || 'M';

            return (
              <div key={item.id} className="variety-card">
                <span className="variety-badge">{item.variety}</span>
                <div className="product-image">{item.icon}</div>
                <h4>{item.name}</h4>
                <p className="variety-desc">{item.desc}</p>
                <div className="variety-price">₹{item.price.toLocaleString('en-IN')}</div>

                {/* Color Selector */}
                <div className="color-chips">
                  {item.colors.map(col => (
                    <div
                      key={col}
                      className={`color-chip ${activeColor === col ? 'active' : ''}`}
                      style={{ backgroundColor: col }}
                      onClick={() => setSelectedColors(prev => ({ ...prev, [item.id]: col }))}
                    />
                  ))}
                </div>

                {/* Size Selector */}
                <div className="size-chips">
                  {['S', 'M', 'L', 'XL'].map(sz => (
                    <span
                      key={sz}
                      className={`size-chip ${activeSize === sz ? 'active' : ''}`}
                      onClick={() => setSelectedSizes(prev => ({ ...prev, [item.id]: sz }))}
                    >
                      {sz}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    className="btn-add"
                    onClick={() => onAddRequestItem(item, activeSize, activeColor, 'Exchange')}
                  >
                    🔄 Exchange
                  </button>
                  <button
                    className="btn-add"
                    style={{ background: '#FFFDD0', color: '#800020', border: '1.5px solid #800020' }}
                    onClick={() => onAddRequestItem(item, activeSize, activeColor, 'Return')}
                  >
                    ↩️ Return
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Exchange & Return Request Tray (Max 5 items) */}
        <div className="trial-room">
          <div className="trial-header">
            <div>
              <h2 style={{ margin: 0, color: '#800020' }}>Exchange & Return Request Tray</h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#666' }}>
                Selected items to Exchange or Return inside Trial Room 0{assignedRoom || 1}.
              </p>
            </div>
            <div style={{ fontWeight: 'bold', color: '#800020' }}>
              Requests: {trialRoom.length} / 5
            </div>
          </div>

          <div className="trial-items">
            {trialRoom.length === 0 ? (
              <p style={{ color: 'gray', fontStyle: 'italic', margin: 'auto' }}>
                No items selected yet. Tap "Exchange" or "Return" on any item above.
              </p>
            ) : (
              trialRoom.map(item => (
                <div key={item.cartId} className="trial-item">
                  <button
                    className="remove-btn"
                    onClick={() => onRemoveFromTrial(item.cartId)}
                    title="Remove"
                  >
                    ×
                  </button>
                  <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: item.actionType === 'Exchange' ? '#800020' : '#b91c1c', marginBottom: '4px' }}>
                    {item.actionType === 'Exchange' ? '🔄 EXCHANGE' : '↩️ RETURN'}
                  </div>
                  <div className="trial-item-icon">{item.icon}</div>
                  <div className="trial-item-title">{item.name}</div>
                  <div className="trial-item-detail">
                    Size: {item.size} • ₹{item.price}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="trial-footer">
            <span style={{ fontSize: '0.85rem', color: '#555' }}>
              Done selecting? Submit your request to notify staff at Trial Room 0{assignedRoom || 1}:
            </span>

            <button
              className="btn-call-associate"
              onClick={onRequestAssociate}
              disabled={trialRoom.length === 0}
            >
              <span>🛎️ Submit Request ({trialRoom.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

