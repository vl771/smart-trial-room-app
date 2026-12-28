// Store Clothing Inventory: 3 Categories (Women, Men, Kids), 5 Types per Category, 3 Varieties per Type
export const CLOTHING_DATA = {
  Women: {
    Topwear: [
      { id: 'w-top-1', variety: 'Variety 1', name: 'Silk Ruffle Blouse', price: 1499, icon: '👚', desc: 'Elegant pleated silk finish with pearl buttons.', colors: ['#E4717A', '#FFFDD0', '#800020'] },
      { id: 'w-top-2', variety: 'Variety 2', name: 'Floral Embroidered Peplum', price: 1799, icon: '🌸', desc: 'Handcrafted floral embroidery with tie-up belt.', colors: ['#f472b6', '#38bdf8', '#fbbf24'] },
      { id: 'w-top-3', variety: 'Variety 3', name: 'Classic Ribbed Turtleneck', price: 1299, icon: '🧶', desc: 'Soft cashmere-cotton knit for winter layering.', colors: ['#1f2937', '#e5e7eb', '#800020'] }
    ],
    Bottomwear: [
      { id: 'w-bot-1', variety: 'Variety 1', name: 'High-Waist Tailored Trousers', price: 1899, icon: '👖', desc: 'Slim-cut ankle length trousers with belt loops.', colors: ['#800020', '#111827', '#d6c0a6'] },
      { id: 'w-bot-2', variety: 'Variety 2', name: 'Pleated Velvet Midi Skirt', price: 2199, icon: '👗', desc: 'Lustrous velvet accordion pleats with metallic glow.', colors: ['#800020', '#1e3a8a', '#475569'] },
      { id: 'w-bot-3', variety: 'Variety 3', name: 'Wide-Leg Linen Palazzos', price: 1399, icon: '🩳', desc: 'Breezy organic cotton-linen with drawstring waist.', colors: ['#FFFDD0', '#E4717A', '#15803d'] }
    ],
    Outerwear: [
      { id: 'w-out-1', variety: 'Variety 1', name: 'Parisian Bouclé Jacket', price: 3499, icon: '🧥', desc: 'Vintage Parisian tweed with gold crest buttons.', colors: ['#fbcfe8', '#FFFDD0', '#111827'] },
      { id: 'w-out-2', variety: 'Variety 2', name: 'Cashmere Waterfall Shrug', price: 2499, icon: '🧣', desc: 'Draped open-front lightweight cashmere layer.', colors: ['#800020', '#9ca3af', '#fde047'] },
      { id: 'w-out-3', variety: 'Variety 3', name: 'Double-Breasted Trench Coat', price: 4299, icon: '🧥', desc: 'Water-resistant beige cotton trench with waist cinch.', colors: ['#d4b996', '#1e293b', '#800020'] }
    ],
    Footwear: [
      { id: 'w-foot-1', variety: 'Variety 1', name: 'Burgundy Suede Stilettos', price: 2999, icon: '👠', desc: '3-inch cushioned pointed toe party heels.', colors: ['#800020', '#111827', '#e2cfb7'] },
      { id: 'w-foot-2', variety: 'Variety 2', name: 'Embellished Block Heel Mules', price: 2199, icon: '👡', desc: 'Slip-on block heels with crystal buckle.', colors: ['#FFFDD0', '#E4717A', '#ca8a04'] },
      { id: 'w-foot-3', variety: 'Variety 3', name: 'Leather Penny Loafers', price: 2499, icon: '👞', desc: 'Chic everyday handcrafted soft leather loafers.', colors: ['#3b2f2f', '#111827', '#800020'] }
    ],
    Accessories: [
      { id: 'w-acc-1', variety: 'Variety 1', name: 'Quilted Chain Crossbody', price: 1899, icon: '👜', desc: 'Textured vegan leather with gold turn-lock.', colors: ['#800020', '#FFFDD0', '#111827'] },
      { id: 'w-acc-2', variety: 'Variety 2', name: 'Pearl Pendant Choker Set', price: 1299, icon: '📿', desc: 'Freshwater cultured pearls with matching earrings.', colors: ['#ffffff', '#fef08a'] },
      { id: 'w-acc-3', variety: 'Variety 3', name: 'Rose Gold Diamond Dial Watch', price: 2799, icon: '⌚', desc: 'Sleek quartz movement with mesh metal strap.', colors: ['#b76e79', '#94a3b8'] }
    ]
  },
  Men: {
    Topwear: [
      { id: 'm-top-1', variety: 'Variety 1', name: 'Burgundy Velvet Tuxedo Blazer', price: 3499, icon: '🧥', desc: 'Satin peak lapel evening jacket for festive occasions.', colors: ['#800020', '#111827', '#1e3a8a'] },
      { id: 'm-top-2', variety: 'Variety 2', name: 'Cream Silk Cutaway Shirt', price: 1899, icon: '👔', desc: 'Wrinkle-resistant Egyptian cotton shirt with cuff accents.', colors: ['#FFFDD0', '#bae6fd', '#fbcfe8'] },
      { id: 'm-top-3', variety: 'Variety 3', name: 'Pima Cotton Mandarin Kurta', price: 1599, icon: '👕', desc: 'Contemporary ethnic long tunic with side vents.', colors: ['#800020', '#FFFDD0', '#15803d'] }
    ],
    Bottomwear: [
      { id: 'm-bot-1', variety: 'Variety 1', name: 'Italian Wool Slim Chinos', price: 2299, icon: '👖', desc: 'Stretch cotton-wool blend with tapered hem.', colors: ['#374151', '#c29b74', '#1e293b'] },
      { id: 'm-bot-2', variety: 'Variety 2', name: 'Dark Indigo Selvedge Jeans', price: 2599, icon: '👖', desc: 'Authentic raw Japanese denim with reinforced rivets.', colors: ['#0f172a', '#1e3a8a'] },
      { id: 'm-bot-3', variety: 'Variety 3', name: 'Pleated Formal Dress Pants', price: 1999, icon: '👖', desc: 'Double forward pleats with expandable comfort waistband.', colors: ['#111827', '#800020', '#6b7280'] }
    ],
    Outerwear: [
      { id: 'm-out-1', variety: 'Variety 1', name: 'Double-Breasted Wool Trench', price: 4999, icon: '🧥', desc: 'Heavyweight thermal blend with epaulets and belt.', colors: ['#d4b996', '#111827', '#800020'] },
      { id: 'm-out-2', variety: 'Variety 2', name: 'Suede Biker Bomber Jacket', price: 3999, icon: '🧥', desc: 'Plush faux-suede with silver hardware zippers.', colors: ['#854d0e', '#1f2937', '#800020'] },
      { id: 'm-out-3', variety: 'Variety 3', name: 'Merino Wool Zip Cardigan', price: 2499, icon: '🧶', desc: 'Fine-gauge knitted zip sweater for casual elegance.', colors: ['#374151', '#800020', '#1e3a8a'] }
    ],
    Footwear: [
      { id: 'm-foot-1', variety: 'Variety 1', name: 'Handcrafted Oxford Brogues', price: 3499, icon: '👞', desc: 'Goodyear welted genuine leather with medallion toe.', colors: ['#630320', '#854d0e', '#111827'] },
      { id: 'm-foot-2', variety: 'Variety 2', name: 'Italian Suede Chelsea Boots', price: 3899, icon: '👢', desc: 'Elastic side goring with lightweight rubber lug sole.', colors: ['#854d0e', '#111827', '#4b5563'] },
      { id: 'm-foot-3', variety: 'Variety 3', name: 'Minimalist White Leather Sneakers', price: 2799, icon: '👟', desc: 'Calfskin leather with OrthoLite cushioned insoles.', colors: ['#ffffff', '#000000'] }
    ],
    Accessories: [
      { id: 'm-acc-1', variety: 'Variety 1', name: 'Chronograph Leather Watch', price: 3299, icon: '⌚', desc: 'Waterproof multi-dial timepiece with sapphire glass.', colors: ['#b76e79', '#94a3b8'] },
      { id: 'm-acc-2', variety: 'Variety 2', name: 'Reversible Italian Leather Belt', price: 1299, icon: '🥋', desc: 'Rotatable buckle (Burgundy on one side, Black on reverse).', colors: ['#800020', '#000000'] },
      { id: 'm-acc-3', variety: 'Variety 3', name: 'Silk Jacquard Tie & Pocket Square', price: 899, icon: '👔', desc: 'Woven micro-pattern matching accessory gift set.', colors: ['#800020', '#1e3a8a', '#d97706'] }
    ]
  },
  Kids: {
    Topwear: [
      { id: 'k-top-1', variety: 'Variety 1', name: 'Junior Cotton Polo & Bowtie', price: 899, icon: '👕', desc: 'Breathable pique cotton with detachable bowtie.', colors: ['#1e3a8a', '#800020', '#facc15'] },
      { id: 'k-top-2', variety: 'Variety 2', name: 'Graphic Dinosaur Hoodie T-Shirt', price: 749, icon: '🦖', desc: 'Soft bio-wash organic cotton with fun 3D crest.', colors: ['#15803d', '#3b82f6', '#ef4444'] },
      { id: 'k-top-3', variety: 'Variety 3', name: 'Festive Jacquard Kurta Set', price: 1199, icon: '👘', desc: 'Ethnic festive Kurta with self-texture golden weave.', colors: ['#800020', '#f59e0b', '#FFFDD0'] }
    ],
    Bottomwear: [
      { id: 'k-bot-1', variety: 'Variety 1', name: 'Comfort Elastic Chino Shorts', price: 699, icon: '🩳', desc: 'Durable twill shorts with elastic rib waistband.', colors: ['#d4b996', '#1e293b', '#E4717A'] },
      { id: 'k-bot-2', variety: 'Variety 2', name: 'Super Stretch Denim Joggers', price: 899, icon: '👖', desc: 'Knit denim joggers with reinforced knee patches.', colors: ['#1e3a8a', '#475569'] },
      { id: 'k-bot-3', variety: 'Variety 3', name: 'Printed Cotton Pyjama Pants', price: 599, icon: '🩳', desc: 'Night & lounge cotton bottoms with cute prints.', colors: ['#fbcfe8', '#bae6fd'] }
    ],
    Outerwear: [
      { id: 'k-out-1', variety: 'Variety 1', name: 'Kids Quilted Puffer Vest', price: 1399, icon: '🦺', desc: 'Windproof lightweight insulated vest jacket.', colors: ['#E4717A', '#1e3a8a', '#facc15'] },
      { id: 'k-out-2', variety: 'Variety 2', name: 'Fleece Lined Varsity Bomber', price: 1599, icon: '🧥', desc: 'Retro college jacket with snap buttons and striped trim.', colors: ['#800020', '#1e3a8a', '#111827'] },
      { id: 'k-out-3', variety: 'Variety 3', name: 'Animal Ears Raincoat Windbreaker', price: 1199, icon: '🧥', desc: 'Waterproof hood with playful 3D animal ears.', colors: ['#f59e0b', '#38bdf8', '#E4717A'] }
    ],
    Footwear: [
      { id: 'k-foot-1', variety: 'Variety 1', name: 'LED Light-Up Sneakers', price: 1499, icon: '👟', desc: 'Shock-absorbing transparent sole with dynamic LEDs.', colors: ['#38bdf8', '#E4717A', '#ffffff'] },
      { id: 'k-foot-2', variety: 'Variety 2', name: 'Kids Velcro Strap Loafers', price: 1299, icon: '👞', desc: 'Easy slip-on formal party loafers for kids.', colors: ['#800020', '#111827', '#854d0e'] },
      { id: 'k-foot-3', variety: 'Variety 3', name: 'Comfort Grip Sport Sandals', price: 799, icon: '👡', desc: 'Water-resistant quick dry straps with anti-skid bottom.', colors: ['#ef4444', '#1e3a8a', '#10b981'] }
    ],
    Accessories: [
      { id: 'k-acc-1', variety: 'Variety 1', name: 'Cartoon Digital LED Watch', price: 499, icon: '⌚', desc: 'Waterproof silicone watch with flashing time display.', colors: ['#E4717A', '#38bdf8', '#800020'] },
      { id: 'k-acc-2', variety: 'Variety 2', name: 'Junior Plaid Bowtie & Suspenders', price: 449, icon: '👔', desc: 'Adjustable clip-on elastic suspenders and bowtie.', colors: ['#800020', '#1e3a8a', '#000000'] },
      { id: 'k-acc-3', variety: 'Variety 3', name: 'Dino Character Mini Backpack', price: 899, icon: '🎒', desc: 'Lightweight plush bag with safety leash strap.', colors: ['#10b981', '#f59e0b'] }
    ]
  }
};

export const CLOTHING_TYPES = ['Topwear', 'Bottomwear', 'Outerwear', 'Footwear', 'Accessories'];

