import React from 'react';

export default function CustomerCategoryView({ onSelectCategory }) {
  return (
    <div className="category-wrapper">
      <div className="category-intro" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#800020', marginBottom: '0.5rem' }}>
          Select Your Category
        </h2>
        <p style={{ fontSize: '1rem', color: '#631024' }}>
          Browse real-time boutique inventory directly from your fitting room mirror
        </p>
      </div>

      <div id="category-view" style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
        {/* Women */}
        <div className="category-card" onClick={() => onSelectCategory('Women')}>
          <div className="animated-avatar">👩🏻</div>
          <h3>Women</h3>
          <p style={{ marginTop: '8px', fontSize: '0.85rem', opacity: 0.8 }}>
            5 Types • 3 Varieties Each
          </p>
        </div>

        {/* Men */}
        <div className="category-card" onClick={() => onSelectCategory('Men')}>
          <div className="animated-avatar">👨🏻</div>
          <h3>Men</h3>
          <p style={{ marginTop: '8px', fontSize: '0.85rem', opacity: 0.8 }}>
            5 Types • 3 Varieties Each
          </p>
        </div>

        {/* Kids */}
        <div className="category-card" onClick={() => onSelectCategory('Kids')}>
          <div className="animated-avatar">👦🏻</div>
          <h3>Kids</h3>
          <p style={{ marginTop: '8px', fontSize: '0.85rem', opacity: 0.8 }}>
            5 Types • 3 Varieties Each
          </p>
        </div>
      </div>
    </div>
  );
}

