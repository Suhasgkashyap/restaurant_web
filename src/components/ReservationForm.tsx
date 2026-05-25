/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Users, MapPin, Contact, Search, Trash2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { Reservation } from '../types';

interface ReservationFormProps {
  preselectedDish?: string;
  onBookingSuccess?: () => void;
  key?: React.Key;
}

export default function ReservationForm({ preselectedDish, onBookingSuccess }: ReservationFormProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'lookup'>('book');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    guests: 2,
    seatingArea: 'dining-room' as 'dining-room' | 'terrace' | 'chefs-counter',
    specialRequests: preselectedDish ? `Interested in the dish: ${preselectedDish}` : '',
  });

  // Submission metrics
  const [loading, setLoading] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string; reservation?: Reservation } | null>(null);

  // Search/Lookup State
  const [searchQuery, setSearchQuery] = useState('');
  const [matchingBookings, setMatchingBookings] = useState<Reservation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  const timeSlots = ['17:00', '18:00', '19:00', '20:30', '21:30', '22:30'];
  const guestsLimits = [1, 2, 3, 4, 5, 6, 8];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuestsSelect = (num: number) => {
    setFormData((prev) => ({ ...prev, guests: num }));
  };

  const handleSelectArea = (area: 'dining-room' | 'terrace' | 'chefs-counter') => {
    setFormData((prev) => ({ ...prev, seatingArea: area }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        setSubmitResult({
          success: true,
          message: data.message,
          reservation: data.reservation,
        });
        // Clear main entries except search lookup elements
        setFormData({
          name: '',
          email: '',
          phone: '',
          date: new Date().toISOString().split('T')[0],
          time: '19:00',
          guests: 2,
          seatingArea: 'dining-room',
          specialRequests: '',
        });
        if (onBookingSuccess) onBookingSuccess();
      } else {
        setSubmitResult({
          success: false,
          message: data.error || 'Unable to register table booking.',
        });
      }
    } catch (err) {
      console.error('Reservation submission error:', err);
      setSubmitResult({
        success: false,
        message: 'Network error. Reservation servers are currently offline.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookingLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchStatus(null);
    setMatchingBookings([]);

    try {
      const response = await fetch(`/api/reservations/lookup?search=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();

      if (data.success) {
        setMatchingBookings(data.reservations);
        if (data.reservations.length === 0) {
          setSearchStatus('No reservations found for this email or phone coordinate.');
        }
      } else {
        setSearchStatus(data.error || 'Lookup encountered an error.');
      }
    } catch (err) {
      console.error('Lookup failure:', err);
      setSearchStatus('Unable to reach lookup database.');
    } finally {
      setSearching(false);
    }
  };

  const handleBookingCancel = async (bookingId: string) => {
    if (!window.confirm('Are you dynamic in cancelling this reservation? This cannot be undone.')) return;

    try {
      const response = await fetch(`/api/reservations/${bookingId}/cancel`, {
        method: 'PUT',
      });
      const data = await response.json();

      if (data.success) {
        alert('Booking successfully cancelled.');
        // Refresh matching listings
        setMatchingBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
        );
        if (onBookingSuccess) onBookingSuccess();
      } else {
        alert(data.error || 'Failed to cancel reservation.');
      }
    } catch (err) {
      console.error('Cancellation error:', err);
      alert('Network disruption occurred.');
    }
  };

  return (
    <section id="reservations" className="py-24 bg-luxury-sand/30 text-luxury-charcoal relative">
      <div className="max-w-7xl mx-auto px-6">
        <div id="reservation-header" className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-[0.4em] font-sans font-bold text-gold-500 uppercase bg-gold-100/60 px-3.5 py-1.5 rounded-full border border-gold-300/10 inline-block mb-3">
            Table Host Registry
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-wide leading-tight mb-4">
            Elysian Reservations
          </h2>
          <div className="w-16 h-[1.5px] bg-gold-400 mx-auto my-5" />
          <p className="font-sans text-xs sm:text-sm text-gray-500 font-light tracking-wide max-w-lg mx-auto leading-relaxed">
            Select your preferred time frame and seating area. Our registry supports instant dining reservations and flexible booking amendments.
          </p>
        </div>

        {/* Master Box container */}
        <div id="reservation-widget-root" className="bg-white border border-gold-900/10 rounded-2xl overflow-hidden shadow-xl max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column highlights panel */}
          <div className="lg:col-span-4 bg-luxury-slate p-8 text-luxury-cream flex flex-col justify-between border-r border-gold-900/10">
            <div>
              <h3 className="font-serif text-xl font-light tracking-wide text-gold-300 mb-6 border-b border-gold-900/20 pb-4">
                Seating Atmosphere
              </h3>

              <div className="space-y-6">
                <div>
                  <h4 className="font-sans font-bold text-[10px] tracking-widest text-gold-400 uppercase mb-1">
                    The Main Great Hall
                  </h4>
                  <p className="text-[11px] text-luxury-cream/70 leading-relaxed font-light font-sans">
                    Intimate premium linen settings, vintage ambient chandelier acoustics, and estate garden view access.
                  </p>
                </div>

                <div>
                  <h4 className="font-sans font-bold text-[10px] tracking-widest text-gold-400 uppercase mb-1">
                    The Garden Terrace
                  </h4>
                  <p className="text-[11px] text-luxury-cream/70 leading-relaxed font-light font-sans">
                    Al-fresco dining under illuminated vines, soft heaters, and romantic outdoor fire pits.
                  </p>
                </div>

                <div>
                  <h4 className="font-sans font-bold text-[10px] tracking-widest text-gold-400 uppercase mb-1">
                    The Maître D\' Chef\'s Counter
                  </h4>
                  <p className="text-[11px] text-luxury-cream/70 leading-relaxed font-light font-sans">
                    Ultra exclusive bar seating directly facing the pass, featuring full chef commentary.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-gold-900/20 mt-8 text-[10px] font-sans text-gold-300/60 tracking-wider uppercase flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-400 shrink-0" />
              <span>Seatings allocated for 120 minutes.</span>
            </div>
          </div>

          {/* Right Column workspace (Forms & Tracking) */}
          <div className="lg:col-span-8 p-6 sm:p-10">
            {/* Nav tabs */}
            <div className="flex border-b border-gold-900/10 mb-8 gap-4 justify-start">
              <button
                id="tab-btn-book"
                onClick={() => setActiveTab('book')}
                className={`pb-3 font-sans uppercase tracking-widest text-[11px] font-bold transition-all relative ${
                  activeTab === 'book' ? 'text-gold-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Arrange New Booking
                {activeTab === 'book' && (
                  <motion.div layoutId="tabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-500" />
                )}
              </button>

              <button
                id="tab-btn-lookup"
                onClick={() => {
                  setActiveTab('lookup');
                  setSubmitResult(null);
                }}
                className={`pb-3 font-sans uppercase tracking-widest text-[11px] font-bold transition-all relative ${
                  activeTab === 'lookup' ? 'text-gold-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Amend Existing Table
                {activeTab === 'lookup' && (
                  <motion.div layoutId="tabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-500" />
                )}
              </button>
            </div>

            {/* Display Booking tab */}
            <AnimatePresence mode="wait">
              {activeTab === 'book' && (
                <motion.div
                  key="bookingFormContainer"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleFormSubmit} className="space-y-6">
                    {/* Seating Area selector */}
                    <div>
                      <label className="text-[10px] font-sans tracking-widest uppercase font-bold text-gray-400 block mb-2">
                        Seating Location Preferency
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {([
                          { id: 'dining-room', label: 'Main Hall' },
                          { id: 'terrace', label: 'Garden Terrace' },
                          { id: 'chefs-counter', label: 'Chefs Counter' },
                        ] as const).map((area) => (
                          <button
                            id={`area-[${area.id}]`}
                            type="button"
                            key={area.id}
                            onClick={() => handleSelectArea(area.id)}
                            className={`py-2 px-2 text-[10px] tracking-wider font-sans font-bold uppercase rounded-lg border transition-all ${
                              formData.seatingArea === area.id
                                ? 'bg-luxury-slate border-luxury-slate text-gold-300 shadow'
                                : 'bg-luxury-sand/20 border-gold-900/10 text-gray-600 hover:bg-gold-500/5'
                            }`}
                          >
                            {area.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Guest selection count circles */}
                    <div>
                      <label className="text-[10px] font-sans tracking-widest uppercase font-bold text-gray-400 block mb-2">
                        Number of Culinary Guests
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {guestsLimits.map((num) => (
                          <button
                            id={`guest-btn-[${num}]`}
                            type="button"
                            key={num}
                            onClick={() => handleGuestsSelect(num)}
                            className={`w-9 h-9 text-xs font-mono font-bold rounded-full border transition-all flex items-center justify-center ${
                              formData.guests === num
                                ? 'bg-gold-500 border-gold-400 text-luxury-slate shadow-sm'
                                : 'bg-transparent border-gold-900/15 text-gray-600 hover:border-gold-400'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date and hour selectors */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-sans tracking-widest uppercase font-bold text-gray-400 flex items-center gap-1 block mb-2">
                          <Calendar className="w-3.5 h-3.5 text-gold-500" />
                          Reservation Date
                        </label>
                        <input
                          id="form-date-input"
                          type="date"
                          name="date"
                          required
                          value={formData.date}
                          onChange={handleInputChange}
                          className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-sans tracking-widest uppercase font-bold text-gray-400 flex items-center gap-1 block mb-2">
                          <Clock className="w-3.5 h-3.5 text-gold-500" />
                          Preferred Seating Time
                        </label>
                        <select
                          id="form-time-select"
                          name="time"
                          value={formData.time}
                          onChange={handleInputChange}
                          className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                        >
                          {timeSlots.map((ts) => (
                            <option key={ts} value={ts}>
                              {ts}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="space-y-4 pt-2 border-t border-gold-900/10">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <input
                            id="form-name-input"
                            type="text"
                            name="name"
                            required
                            placeholder="Guest Full Name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                          />
                        </div>

                        <div>
                          <input
                            id="form-phone-input"
                            type="tel"
                            name="phone"
                            required
                            placeholder="Phone Coordinate number"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                          />
                        </div>
                      </div>

                      <div>
                        <input
                          id="form-email-input"
                          type="email"
                          name="email"
                          required
                          placeholder="Your email coordinates (for validation notice)"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                        />
                      </div>

                      <div>
                        <textarea
                          id="form-requests-input"
                          name="specialRequests"
                          rows={2}
                          placeholder="Tell us of any physical limitations, allergies, seat preferency, or celebration milestones (optional)"
                          value={formData.specialRequests}
                          onChange={handleInputChange}
                          className="w-full bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                        />
                      </div>
                    </div>

                    {/* Submit Result notices */}
                    {submitResult && (
                      <div
                        id="submit-result-status"
                        className={`p-4 rounded-xl border flex items-start gap-3 ${
                          submitResult.success
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                      >
                        {submitResult.success ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider font-sans">
                            {submitResult.success ? 'Table Arrangement Confirmed' : 'Registry Exception'}
                          </p>
                          <p className="text-[11px] leading-relaxed mt-0.5 font-sans font-light">
                            {submitResult.message}
                          </p>
                          {submitResult.reservation && (
                            <div className="mt-2 text-[10px] font-mono tracking-wider text-emerald-900/60 uppercase">
                              Booking Identifier: {submitResult.reservation.id} Seat: {submitResult.reservation.seatingArea}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        id="form-submit-btn"
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 flex items-center justify-center bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-white rounded-xl font-sans tracking-widest text-[11px] uppercase font-bold shadow transition-all duration-300 disabled:opacity-50"
                      >
                        {loading ? 'Submitting Registry details...' : 'Transcribe Table Booking'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {activeTab === 'lookup' && (
                <motion.div
                  key="lookupTrackerContainer"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <form onSubmit={handleBookingLookup} className="flex gap-2">
                    <input
                      id="lookup-search-input"
                      type="text"
                      required
                      placeholder="Enter reservation email address or phone coordinate"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-grow bg-luxury-sand/25 border border-gold-900/10 rounded-xl px-4 py-3.5 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                    />
                    <button
                      id="lookup-search-submit"
                      type="submit"
                      disabled={searching}
                      className="px-6 rounded-xl bg-luxury-slate hover:bg-gold-600 text-white hover:text-luxury-slate font-sans tracking-wider text-xs uppercase font-bold transition-all shrink-0 flex items-center gap-1.5"
                    >
                      <Search className="w-4 h-4" />
                      Search
                    </button>
                  </form>

                  {searching && (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gold-500" />
                    </div>
                  )}

                  {searchStatus && (
                    <div className="p-4 bg-gold-50/50 border border-gold-200/50 rounded-xl text-center text-xs font-sans text-gray-500 italic">
                      {searchStatus}
                    </div>
                  )}

                  {matchingBookings.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-sans tracking-widest uppercase font-bold text-gray-400">
                        {matchingBookings.length} Logged Arrangement(s)
                      </h4>

                      <div className="space-y-3">
                        {matchingBookings.map((res) => (
                          <div
                            key={res.id}
                            className="p-5 border border-gold-900/10 rounded-xl bg-luxury-cream/30 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-serif text-[15px] font-medium text-luxury-charcoal">
                                  {res.name}
                                </span>
                                <span
                                  className={`text-[8px] font-sans uppercase font-bold px-2 py-0.5 rounded tracking-widest ${
                                    res.status === 'approved'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/20'
                                      : res.status === 'pending'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200/20'
                                        : 'bg-red-50 text-red-700 border border-red-200/20'
                                  }`}
                                >
                                  {res.status}
                                </span>
                              </div>

                              <p className="text-xs font-sans text-gray-500 font-light tracking-wide flex items-center gap-1.5">
                                <span className="font-mono">{res.date}</span> at <span className="font-mono text-gold-600 font-bold">{res.time}</span> • {res.guests} Guests • <span className="capitalize">{res.seatingArea.replace('-', ' ')}</span>
                              </p>

                              {res.specialRequests && (
                                <p className="text-[10.5px] font-sans text-gray-400 italic bg-white/50 p-2.5 rounded border border-gray-100 max-w-lg mt-2">
                                  "{res.specialRequests}"
                                </p>
                              )}
                            </div>

                            {res.status !== 'cancelled' && (
                              <button
                                id={`cancel-booking-btn-[${res.id}]`}
                                type="button"
                                onClick={() => handleBookingCancel(res.id)}
                                className="self-end sm:self-center flex items-center gap-1 border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-sans font-semibold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-colors inline-block"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Cancel Seat
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
