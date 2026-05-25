/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'starters' | 'mains' | 'desserts' | 'beverages';
  tags: string[]; // e.g. ['Vegan', 'Gluten-Free', 'Chef\'s Special', 'Nut-Free', 'Organic']
  image: string; // Unsplash url
  calories?: number;
}

export type ReservationStatus = 'approved' | 'pending' | 'cancelled';

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  guests: number;
  status: ReservationStatus;
  specialRequests?: string;
  seatingArea: 'dining-room' | 'terrace' | 'chefs-counter';
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number; // 1 to 5
  comment: string;
  date: string; // YYYY-MM-DD
  approved: boolean;
}

export interface TimeSlot {
  time: string; // "17:00", "18:00", etc.
  capacity: number; // total seats limit
  booked: number; // seats booked
}

export interface AdminStats {
  totalReservationsList: number;
  approvedCount: number;
  pendingCount: number;
  cancelledCount: number;
  totalGuests: number;
  popularArea: string;
  averageRating: number;
}
