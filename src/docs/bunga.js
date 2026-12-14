const crudDocs = require('./crud');

module.exports = crudDocs({
  tag: 'Toko Bunga',
  path: 'bunga',
  properties: {
    nama: { type: 'string', maxLength: 100, example: 'Buket Mawar' },
    warna: { type: 'string', maxLength: 30, example: 'Merah' },
    harga: { type: 'number', example: 175000 },
    stok: { type: 'integer', example: 8 },
    deskripsi: { type: 'string', example: '10 tangkai mawar segar' },
    foto: { type: 'string', example: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500' },
  },
  required: ['nama', 'warna', 'harga', 'stok'],
});