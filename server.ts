/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { MenuItem, Reservation, Review } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to file-based persistent storage
const DB_PATH = path.join(process.cwd(), 'data.json');

// --- ELEGANT RESTAURANT SEED DATA ---
const INITIAL_MENU: MenuItem[] = [
  // STARTERS
  {
    id: 'm1',
    name: 'Pan-Seared Hand-Dived Scallops',
    description: 'Caramelized cauliflower purée, roasted hazelnut butter, shaved black truffle, estate herbs.',
    price: 28,
    category: 'starters',
    tags: ['Chef\'s Special', 'Gluten-Free'],
    image: 'https://images.unsplash.com/photo-1532636875304-0c8fe119aa9e?auto=format&fit=crop&w=800&q=80',
    calories: 320,
  },
  {
    id: 'm2',
    name: 'Heritage Heirloom Beet Carpaccio',
    description: 'Aged goat cheese mousse, wild honey emulsion, caramelized walnuts, baby microgreens.',
    price: 19,
    category: 'starters',
    tags: ['Vegan', 'Gluten-Free', 'Nut-Free'],
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    calories: 240,
  },
  {
    id: 'm3',
    name: 'Truffle-Infused Capellini d\'Oro',
    description: 'Angel hair tossed in double cream, Normandy butter, fresh Umbrian black truffle shavings.',
    price: 24,
    category: 'starters',
    tags: ['Chef\'s Special', 'Vegetarian'],
    image: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=800&q=80',
    calories: 450,
  },
  
  // MAINS
  {
    id: 'm4',
    name: 'Roasted Herb-Crusted Rack of Lamb',
    description: 'Dijon herb crumb, sweet potato fondant, glazed baby carrots, rosemary shallot jus.',
    price: 49,
    category: 'mains',
    tags: ['Chef\'s Special', 'Signature'],
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    calories: 780,
  },
  {
    id: 'm5',
    name: 'Pacific Bluefin Sea Bass Flambé',
    description: 'Pan-seared Chilean sea bass, saffron-cognac reduction, braised leeks, parsnip cloud.',
    price: 46,
    category: 'mains',
    tags: ['Gluten-Free', 'Nut-Free'],
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    calories: 520,
  },
  {
    id: 'm6',
    name: 'Wild Forest Mushroom Risotto',
    description: 'Chanterelle, porcini, and morel mushrooms, creamy Vialone Nano rice, aged Parmigiano-Reggiano, white truffle foam.',
    price: 36,
    category: 'mains',
    tags: ['Vegetarian', 'Gluten-Free'],
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80',
    calories: 580,
  },
  {
    id: 'm7',
    name: 'Prime Grass-Fed USDA Ribeye Tenderloin',
    description: '45-day dry-aged 12oz cut, smoked cherry wood sea salt, confit garlic clove, truffle shoestring frites.',
    price: 58,
    category: 'mains',
    tags: ['Signature', 'Nut-Free'],
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    calories: 890,
  },

  // DESSERTS
  {
    id: 'm8',
    name: '72% Grand Cru Chocolate Soufflé',
    description: 'Valrhona dark chocolate core, Madagascan vanilla bean gelato, hot gold leaf liqueur pour.',
    price: 18,
    category: 'desserts',
    tags: ['Signature', 'Vegetarian'],
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    calories: 480,
  },
  {
    id: 'm9',
    name: 'Kyoto Uji Matcha Crème Brûlée',
    description: 'Silky stone-ground reserve green tea custard, crunchy burnt sugar shell, organic fresh raspberries.',
    price: 16,
    category: 'desserts',
    tags: ['Vegetarian', 'Gluten-Free'],
    image: 'https://images.unsplash.com/photo-1516685018646-549198525c1b?auto=format&fit=crop&w=800&q=80',
    calories: 360,
  },
  {
    id: 'm10',
    name: 'Deconstructed Meyer Lemon Mille-Feuille',
    description: 'Crisp caramelized puff pastry layers, zesty lemon curd, wild lavender chantilly cream.',
    price: 17,
    category: 'desserts',
    tags: ['Vegetarian'],
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
    calories: 410,
  },

  // BEVERAGES
  {
    id: 'm11',
    name: 'The Smoked Fig Old Fashioned',
    description: 'Bourbon, house black fig tincture, Angostura bark bitters, cedar wood cold smoke.',
    price: 22,
    category: 'beverages',
    tags: ['Signature', 'Vegan', 'Gluten-Free'],
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm12',
    name: 'Grand Reserve Napa Valley Cabernet',
    description: 'A dark, heavy ruby vintage with hints of plum, vanilla, and sweet roasted oak finish. Sold by the glass.',
    price: 26,
    category: 'beverages',
    tags: ['Vegan', 'Gluten-Free'],
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm13',
    name: 'Empress Orchid Hibiscus Infusion',
    description: 'Artisanal organic cold hibiscus tea, elderflower tonic water, fresh edible orchids, zero proof mocktail.',
    price: 14,
    category: 'beverages',
    tags: ['Vegan', 'Gluten-Free', 'Organic'],
    image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80',
  }
];

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-1',
    name: 'Victoria Hawthorne',
    email: 'victoria@hawthorne.com',
    phone: '+1 (555) 234-5678',
    date: '2026-05-25',
    time: '19:00',
    guests: 4,
    status: 'approved',
    specialRequests: 'Anniversary dinner. Window table with garden view is highly requested.',
    seatingArea: 'dining-room',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'res-2',
    name: 'Arthur Pendelton',
    email: 'arthur.p@heritage.org',
    phone: '+1 (555) 876-5432',
    date: '2026-05-25',
    time: '20:30',
    guests: 2,
    status: 'approved',
    specialRequests: 'Slight gluten allergy. Needs GF accommodations.',
    seatingArea: 'chefs-counter',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'res-3',
    name: 'Cassandra Caine',
    email: 'cass@cainelaw.com',
    phone: '+1 (555) 987-1234',
    date: '2026-05-26',
    time: '18:00',
    guests: 6,
    status: 'pending',
    specialRequests: 'Corporate client dinner. Quiet area preferred.',
    seatingArea: 'terrace',
    createdAt: new Date().toISOString(),
  }
];

const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Dr. Evelyn Montgomery',
    rating: 5,
    comment: 'The Truffle Capellini is divine. The staff handles pairings with remarkable grace. Truly the finest culinary gem in the city. The terrace dining is magical under soft lights.',
    date: '2026-05-10',
    approved: true
  },
  {
    id: 'rev-2',
    name: 'Marcus Sterling',
    rating: 5,
    comment: 'Exceptional dry aged Ribeye. Flawlessly cooked, exquisite crust, melt-in-your-mouth tenderness. The Smoked Fig Old Fashioned is a absolute masterpiece of mixology.',
    date: '2026-05-18',
    approved: true
  },
  {
    id: 'rev-3',
    name: 'Sienna Westbrook',
    rating: 4,
    comment: 'A lovely atmospheric dinner. Service was slightly slow at the turn, but the hand-dived scallops completely made up for it. Saffron sea bass is highly recommended.',
    date: '2026-05-22',
    approved: true
  },
];

// Seating capacity configuration per area per 1.5-hour slot
const SEATING_CAPACITY = {
  'dining-room': 24, // maximum concurrent dining guests
  'terrace': 16,
  'chefs-counter': 8,
};

// Database utility loader
function loadDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const defaultData = {
        reservations: INITIAL_RESERVATIONS,
        reviews: INITIAL_REVIEWS,
      };
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading JSON DB, falling back to RAM:', error);
    return {
      reservations: INITIAL_RESERVATIONS,
      reviews: INITIAL_REVIEWS,
    };
  }
}

// Database utility saver
function saveDB(data: { reservations: Reservation[]; reviews: Review[] }) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to JSON DB:', error);
  }
}

// --- API ENDPOINTS ---

// 1. Get menu
app.get('/api/menu', (req, res) => {
  res.json({ success: true, menu: INITIAL_MENU });
});

// 2. Clear bookings or restore seed metrics
app.post('/api/reset', (req, res) => {
  const seed = {
    reservations: INITIAL_RESERVATIONS,
    reviews: INITIAL_REVIEWS,
  };
  saveDB(seed);
  res.json({ success: true, message: 'Database reset to luxury default seeds successfully' });
});

// 3. Submit booking reservation
app.post('/api/reservations', (req, res) => {
  const { name, email, phone, date, time, guests, specialRequests, seatingArea } = req.body;

  if (!name || !email || !phone || !date || !time || !guests || !seatingArea) {
    return res.status(400).json({ success: false, error: 'All fields are required to confirm your reservation.' });
  }

  const numGuests = parseInt(guests, 10);
  if (isNaN(numGuests) || numGuests <= 0) {
    return res.status(400).json({ success: false, error: 'A valid guest count is required.' });
  }

  const db = loadDB();

  // Capacity calculation: get occupied seats for this date, time and area
  const concurrentBookings = db.reservations.filter(
    (r: Reservation) => r.date === date && r.time === time && r.seatingArea === seatingArea && r.status !== 'cancelled'
  );

  const usedSeats = concurrentBookings.reduce((sum: number, r: Reservation) => sum + r.guests, 0);
  const maxCapacity = SEATING_CAPACITY[seatingArea as keyof typeof SEATING_CAPACITY] || 20;

  let assignedStatus: 'approved' | 'pending' = 'approved';
  let message = 'Your fine-dining table is instantly booked and confirmed. We look forward to hosting you.';

  if (usedSeats + numGuests > maxCapacity) {
    // Completely waitlisted / pending staff review due to overcapacity
    assignedStatus = 'pending';
    message = 'Requested seating exceeds standard spacing for this time slot. Your reservation is pending review by our Maître D\'. We will contact you shortly.';
  } else if (usedSeats + numGuests > maxCapacity * 0.8) {
    // Close to limit - put pending or flag for review
    assignedStatus = 'pending';
    message = 'Reservations are extremely limited for this hour. Row is held for Maître D\' review. We will notify you shortly.';
  }

  const newReservation: Reservation = {
    id: `res-${Date.now()}`,
    name,
    email: email.toLowerCase().trim(),
    phone,
    date,
    time,
    guests: numGuests,
    status: assignedStatus,
    specialRequests,
    seatingArea,
    createdAt: new Date().toISOString(),
  };

  db.reservations.unshift(newReservation);
  saveDB(db);

  res.status(201).json({
    success: true,
    message,
    reservation: newReservation,
  });
});

// 4. Retrieve bookings by User Email or Phone (Real Customer lookup!)
app.get('/api/reservations/lookup', (req, res) => {
  const query = (req.query.search as string || '').toLowerCase().trim();
  if (!query) {
    return res.status(400).json({ success: false, error: 'Please enter your reservation email or phone number.' });
  }

  const db = loadDB();
  const matched = db.reservations.filter(
    (r: Reservation) => r.email === query || r.phone.replace(/\s+/g, '') === query.replace(/\s+/g, '')
  );

  res.json({ success: true, reservations: matched });
});

// 5. Cancel reservation (User-driven or Admin-driven)
app.put('/api/reservations/:id/cancel', (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  
  const index = db.reservations.findIndex((r: Reservation) => r.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Reservation not found.' });
  }

  db.reservations[index].status = 'cancelled';
  saveDB(db);

  res.json({ success: true, message: 'Reservation has been cancelled successfully.', reservation: db.reservations[index] });
});

// 6. Approve or Change status reservation (Admin portal)
app.put('/api/reservations/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (status !== 'approved' && status !== 'pending' && status !== 'cancelled') {
    return res.status(400).json({ success: false, error: 'Invalid booking reservation status.' });
  }

  const db = loadDB();
  const index = db.reservations.findIndex((r: Reservation) => r.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Reservation not found.' });
  }

  db.reservations[index].status = status;
  saveDB(db);

  res.json({ success: true, message: `Reservation marked as ${status} successfully.`, reservation: db.reservations[index] });
});

// 7. Get approved guest reviews
app.get('/api/reviews', (req, res) => {
  const db = loadDB();
  const approvedReviews = db.reviews.filter((r: Review) => r.approved);
  res.json({ success: true, reviews: approvedReviews });
});

// 8. Submit new review
app.post('/api/reviews', (req, res) => {
  const { name, rating, comment } = req.body;

  if (!name || !rating || !comment) {
    return res.status(400).json({ success: false, error: 'All fields are required to submit an experience review.' });
  }

  const numericRating = parseFloat(rating);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ success: false, error: 'Experience rating must be a score between 1 and 5.' });
  }

  const db = loadDB();
  const newReview: Review = {
    id: `rev-${Date.now()}`,
    name,
    rating: numericRating,
    comment,
    date: new Date().toISOString().split('T')[0],
    approved: true, // auto approve for our polished playground website
  };

  db.reviews.unshift(newReview);
  saveDB(db);

  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback! Your review is elegant addition to our wall.',
    review: newReview,
  });
});

// 9. Get Administration Analytics Dashboard stats
app.get('/api/admin/stats', (req, res) => {
  const db = loadDB();
  const activeBookings = db.reservations.filter((r: Reservation) => r.status !== 'cancelled');
  
  const totalGuests = activeBookings.reduce((sum: number, r: Reservation) => sum + r.guests, 0);
  const averageRating = db.reviews.length > 0 
    ? parseFloat((db.reviews.reduce((sum: number, r: Review) => sum + r.rating, 0) / db.reviews.length).toFixed(1))
    : 5.0;

  // Find most popular reservation area
  const areaCounts: Record<string, number> = activeBookings.reduce((counts: Record<string, number>, r: Reservation) => {
    counts[r.seatingArea] = (counts[r.seatingArea] || 0) + 1;
    return counts;
  }, {});

  let popularArea = 'Dining Room';
  let maxAreaCount = 0;
  for (const [area, count] of Object.entries(areaCounts) as [string, number][]) {
    if (count > maxAreaCount) {
      maxAreaCount = count;
      popularArea = area === 'dining-room' ? 'Dining Room' : area === 'chefs-counter' ? "Chef's Counter" : 'Garden Terrace';
    }
  }

  res.json({
    success: true,
    stats: {
      totalReservationsList: db.reservations.length,
      approvedCount: db.reservations.filter((r: Reservation) => r.status === 'approved').length,
      pendingCount: db.reservations.filter((r: Reservation) => r.status === 'pending').length,
      cancelledCount: db.reservations.filter((r: Reservation) => r.status === 'cancelled').length,
      totalGuests,
      popularArea,
      averageRating,
      allReservations: db.reservations, // send list for display as well
    }
  });
});

// --- VITE DEV SERVER AND PRODUCTION INDEX INTEGRATION ---
async function startServer() {
  // Vite dev server mounting
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
