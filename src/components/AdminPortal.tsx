/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, CalendarRange, Clock, Users, Star, RotateCcw, CheckCircle, Ban, Hourglass, Landmark, HelpCircle } from 'lucide-react';
import { Reservation, AdminStats } from '../types';

interface AdminPortalProps {
  onDatabaseModified?: () => void;
  onClosePortal?: () => void;
  key?: React.Key;
}

export default function AdminPortal({ onDatabaseModified, onClosePortal }: AdminPortalProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  // Filtering for reservations listed inside admin view
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'cancelled'>('all');
  const [areaFilter, setAreaFilter] = useState<'all' | 'dining-room' | 'terrace' | 'chefs-counter'>('all');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
        setReservations(data.stats.allReservations);
      } else {
        setError('Maître D\' archives are currently locked.');
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
      setError('Unable to link with administrative databases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateStatus = async (bookingId: string, newStatus: 'approved' | 'pending' | 'cancelled') => {
    setUpdatingId(bookingId);
    try {
      const response = await fetch(`/api/reservations/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        // Refresh stats
        await fetchAdminData();
        if (onDatabaseModified) onDatabaseModified();
      } else {
        alert(data.error || 'Failed to revise booking status.');
      }
    } catch (err) {
      console.error('Status alteration failure:', err);
      alert('Internal connection error.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRestoreDatabaseSeed = async () => {
    if (!window.confirm('Restore administrative archives back to preset gastromony defaults? This resets modified reservations.')) return;

    try {
      const response = await fetch('/api/reset', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        alert(data.message);
        await fetchAdminData();
        if (onDatabaseModified) onDatabaseModified();
      }
    } catch (err) {
      console.error('Restoration error:', err);
      alert('Restoration engine offline.');
    }
  };

  // Filter conditions
  const filteredReservations = reservations.filter((res) => {
    const statusMatch = statusFilter === 'all' || res.status === statusFilter;
    const areaMatch = areaFilter === 'all' || res.seatingArea === areaFilter;
    return statusMatch && areaMatch;
  });

  // Calculate capacities for dashboard progress indicators
  const getAreaDistribution = () => {
    const counts = { 'dining-room': 0, terrace: 0, 'chefs-counter': 0 };
    let activeTotal = 0;
    
    reservations.forEach((r) => {
      if (r.status !== 'cancelled') {
        counts[r.seatingArea] = (counts[r.seatingArea] || 0) + r.guests;
        activeTotal += r.guests;
      }
    });

    return {
      diningRoom: {
        seatsBooked: counts['dining-room'],
        percent: activeTotal > 0 ? Math.round((counts['dining-room'] / activeTotal) * 100) : 0,
      },
      terrace: {
        seatsBooked: counts['terrace'],
        percent: activeTotal > 0 ? Math.round((counts['terrace'] / activeTotal) * 100) : 0,
      },
      chefsCounter: {
        seatsBooked: counts['chefs-counter'],
        percent: activeTotal > 0 ? Math.round((counts['chefs-counter'] / activeTotal) * 100) : 0,
      },
      activeTotal,
    };
  };

  const areaDistribution = getAreaDistribution();

  return (
    <section id="admin-portal" className="py-24 bg-luxury-slate text-luxury-cream border-t border-gold-900/40 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1a1d1f,transparent_60%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header toolbar */}
        <div id="admin-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 pb-8 border-b border-gold-900/20">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-gold-400" />
              <span className="text-[10px] tracking-[0.4em] font-sans font-bold text-gold-400 uppercase">
                Maître d’ Hôtel Registry Console
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-wide text-white">
              Elysium Backstage
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              id="admin-reset-db-btn"
              onClick={handleRestoreDatabaseSeed}
              className="flex items-center gap-1.5 bg-gold-950/40 hover:bg-gold-500/10 text-gold-300 border border-gold-400/25 px-4.5 py-2.5 rounded-xl text-[10px] font-sans uppercase font-bold tracking-widest transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Archives
            </button>
            
            {onClosePortal && (
              <button
                id="admin-close-btn"
                onClick={onClosePortal}
                className="bg-gold-500 hover:bg-gold-400 text-luxury-slate px-5 py-2.5 rounded-xl text-[10px] font-sans uppercase font-bold tracking-widest transition-all shadow-md"
              >
                Exit Portal view
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gold-500 mx-auto mb-4" />
            <p className="text-xs font-sans tracking-widest text-gold-400 uppercase">Indexing Registries...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto bg-gold-950/20 border border-gold-900/30 rounded-2xl">
            <p className="text-red-400 text-xs font-semibold font-sans">{error}</p>
            <button onClick={fetchAdminData} className="mt-4 text-xs font-sans text-gold-400 underline">Try Relinking</button>
          </div>
        ) : stats ? (
          <div className="space-y-10">
            {/* Analytics Dashboard Grid */}
            <div id="analytics-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Stat Card 1 */}
              <div className="bg-luxury-slate/30 border border-gold-900/15 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-gray-400 text-[10px] font-sans font-bold tracking-widest uppercase">Total Listings</span>
                  <CalendarRange className="w-4 h-4 text-gold-400" />
                </div>
                <div className="font-serif text-3xl text-white font-light">{stats.totalReservationsList}</div>
                <p className="text-[10px] text-gray-500 font-sans tracking-wider mt-1.5 uppercase">Bookings ledgered in RAM</p>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-luxury-slate/30 border border-gold-900/15 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-gray-400 text-[10px] font-sans font-bold tracking-widest uppercase">Approved Seats</span>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="font-serif text-3xl text-white font-light">{stats.approvedCount}</div>
                <p className="text-[10px] text-emerald-500/60 font-sans tracking-wider mt-1.5 uppercase">{stats.pendingCount} pending verification</p>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-luxury-slate/30 border border-gold-900/15 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-gray-400 text-[10px] font-sans font-bold tracking-widest uppercase">Active Guest Load</span>
                  <Users className="w-4 h-4 text-gold-400" />
                </div>
                <div className="font-serif text-3xl text-white font-light">{stats.totalGuests}</div>
                <p className="text-[10px] text-gray-500 font-sans tracking-wider mt-1.5 uppercase">Committed covers in periods</p>
              </div>

              {/* Stat Card 4 */}
              <div className="bg-luxury-slate/30 border border-gold-900/15 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-gray-400 text-[10px] font-sans font-bold tracking-widest uppercase">Visitor Reviews</span>
                  <Star className="w-4 h-4 text-gold-400 fill-gold-400/20" />
                </div>
                <div className="font-serif text-3xl text-white font-light">{stats.averageRating} / 5.0</div>
                <p className="text-[10px] text-gold-400/60 font-sans tracking-wider mt-1.5 uppercase">Elegancy index rating</p>
              </div>
            </div>

            {/* Middle analytics: Seating distributions progress chart */}
            <div className="bg-[#171a1c] border border-gold-900/15 p-8 rounded-2xl">
              <h3 className="font-serif text-lg text-gold-300 font-light tracking-wide mb-6">
                Covers Seating Distribution Demand (Active Covers: {areaDistribution.activeTotal})
              </h3>
              
              <div className="space-y-5">
                {/* Dining Room */}
                <div>
                  <div className="flex justify-between text-xs font-sans text-gray-300 mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Great Main Dining Hall ({areaDistribution.diningRoom.seatsBooked} seats booked)</span>
                    <span className="font-mono text-gold-400">{areaDistribution.diningRoom.percent}%</span>
                  </div>
                  <div className="w-full bg-luxury-slate h-2.5 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gold-400 h-full rounded-full transition-all duration-500" style={{ width: `${areaDistribution.diningRoom.percent}%` }} />
                  </div>
                </div>

                {/* Terrace */}
                <div>
                  <div className="flex justify-between text-xs font-sans text-gray-300 mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">The Garden Terrace ({areaDistribution.terrace.seatsBooked} seats booked)</span>
                    <span className="font-mono text-gold-400">{areaDistribution.terrace.percent}%</span>
                  </div>
                  <div className="w-full bg-luxury-slate h-2.5 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gold-500 h-full rounded-full transition-all duration-500" style={{ width: `${areaDistribution.terrace.percent}%` }} />
                  </div>
                </div>

                {/* Chef's Counter */}
                <div>
                  <div className="flex justify-between text-xs font-sans text-gray-300 mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Maître D\' Chef\'s Counter ({areaDistribution.chefsCounter.seatsBooked} seats booked)</span>
                    <span className="font-mono text-gold-400">{areaDistribution.chefsCounter.percent}%</span>
                  </div>
                  <div className="w-full bg-luxury-slate h-2.5 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gold-200 h-full rounded-full transition-all duration-500" style={{ width: `${areaDistribution.chefsCounter.percent}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Core registries management list */}
            <div id="booking-registries" className="bg-luxury-slate/20 border border-gold-900/15 rounded-2xl overflow-hidden shadow-2xl">
              {/* Toolbar filters inside backend view */}
              <div className="p-6 bg-luxury-slate/60 border-b border-gold-900/15 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h3 className="font-serif text-lg text-white font-light">
                  Active Reservatories Ledger
                </h3>

                <div className="flex flex-wrap gap-2">
                  {/* Status filter selection */}
                  <select
                    id="admin-status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="bg-luxury-slate/80 border border-gold-900/20 text-gold-300 rounded-lg px-3 py-1.5 text-[10px] font-sans uppercase font-bold focus:outline-none"
                  >
                    <option value="all">ANY STATUS</option>
                    <option value="approved">APPROVED ONLY</option>
                    <option value="pending">PENDING ONLY</option>
                    <option value="cancelled">CANCELLED ONLY</option>
                  </select>

                  {/* Area filter selection */}
                  <select
                    id="admin-area-filter"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value as any)}
                    className="bg-luxury-slate/80 border border-gold-900/20 text-gold-300 rounded-lg px-3 py-1.5 text-[10px] font-sans uppercase font-bold focus:outline-none"
                  >
                    <option value="all">ANY ATMOSPHERE</option>
                    <option value="dining-room">MAIN HALL</option>
                    <option value="terrace">GARDEN TERRACE</option>
                    <option value="chefs-counter">CHEFS COUNTER</option>
                  </select>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-gold-900/10 text-gray-400 text-[10px] font-sans uppercase tracking-widest font-bold">
                      <th className="py-4 px-6 text-center">Patron Details</th>
                      <th className="py-4 px-6 text-center">Date & Time</th>
                      <th className="py-4 px-5 text-center">Guests</th>
                      <th className="py-4 px-5 text-center">Room Atmosphere</th>
                      <th className="py-4 px-6 text-center">Status</th>
                      <th className="py-4 px-6 text-right">Actions Actionable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-900/5 text-xs text-luxury-cream/80">
                    {filteredReservations.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-gray-500 italic font-sans">
                          No matching reservations found inside registered archives.
                        </td>
                      </tr>
                    ) : (
                      filteredReservations.map((res) => (
                        <tr key={res.id} className="hover:bg-gold-500/5 transition-colors">
                          {/* Col 1 */}
                          <td className="py-5 px-6">
                            <span className="font-serif text-white font-medium text-[13.5px] block">{res.name}</span>
                            <span className="font-mono text-gray-400 text-[10.5px] block mt-0.5">{res.email}</span>
                            <span className="text-gray-500 text-[10px] block font-light">{res.phone}</span>
                            {res.specialRequests && (
                              <span className="block mt-1.5 p-2 bg-black/30 border border-gold-900/10 rounded text-[9.5px] text-gold-300 italic max-w-sm">
                                "{res.specialRequests}"
                              </span>
                            )}
                          </td>

                          {/* Col 2 */}
                          <td className="py-5 px-6 text-center">
                            <span className="font-mono font-medium block">{res.date}</span>
                            <span className="font-mono text-gold-400 font-bold block mt-0.5">{res.time}</span>
                          </td>

                          {/* Col 3 */}
                          <td className="py-5 px-5 text-center">
                            <span className="font-mono font-bold text-sm text-gray-300 bg-luxury-slate px-2 py-0.5 rounded border border-white/5">{res.guests}</span>
                          </td>

                          {/* Col 4 */}
                          <td className="py-5 px-5 text-center">
                            <span className="bg-gold-950/20 text-gold-300 px-2.5 py-1 text-[9px] font-sans font-bold uppercase rounded tracking-wider border border-gold-900/15">
                              {res.seatingArea === 'dining-room'
                                ? 'Main Hall'
                                : res.seatingArea === 'chefs-counter'
                                  ? "Chef's Counter"
                                  : 'Garden Terrace'}
                            </span>
                          </td>

                          {/* Col 5 */}
                          <td className="py-5 px-6 text-center">
                            <span
                              className={`text-[8px] font-sans uppercase font-bold px-2 py-1 rounded tracking-widest ${
                                res.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : res.status === 'pending'
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                              }`}
                            >
                              {res.status}
                            </span>
                          </td>

                          {/* Col 6 */}
                          <td className="py-5 px-6 text-right">
                            <div className="flex gap-2 justify-end">
                              {/* Approve Button */}
                              {res.status !== 'approved' && (
                                <button
                                  id={`approve-btn-[${res.id}]`}
                                  onClick={() => handleUpdateStatus(res.id, 'approved')}
                                  disabled={updatingId === res.id}
                                  className="p-1 px-2.5 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded text-[10px] font-sans font-bold uppercase tracking-wider flex items-center gap-1 transition-colors disabled:opacity-50"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Approve
                                </button>
                              )}

                              {/* Hold/Pending Button */}
                              {res.status !== 'pending' && (
                                <button
                                  id={`hold-btn-[${res.id}]`}
                                  onClick={() => handleUpdateStatus(res.id, 'pending')}
                                  disabled={updatingId === res.id}
                                  className="p-1 px-2.5 bg-amber-600/90 hover:bg-amber-500 text-white rounded text-[10px] font-sans font-bold uppercase tracking-wider flex items-center gap-1 transition-colors disabled:opacity-50"
                                >
                                  <Hourglass className="w-3.5 h-3.5" />
                                  Hold
                                </button>
                              )}

                              {/* Cancel Button */}
                              {res.status !== 'cancelled' && (
                                <button
                                  id={`cancel-btn-[${res.id}]`}
                                  onClick={() => handleUpdateStatus(res.id, 'cancelled')}
                                  disabled={updatingId === res.id}
                                  className="p-1 px-2.5 bg-red-600/90 hover:bg-red-500 text-white rounded text-[10px] font-sans font-bold uppercase tracking-wider flex items-center gap-1 transition-colors disabled:opacity-50"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                  Decline
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-gray-500 font-sans">No admin statistics generated. Please log reservations.</div>
        )}
      </div>
    </section>
  );
}
