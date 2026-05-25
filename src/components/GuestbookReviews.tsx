/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquarePlus, Quote, CheckCircle2, Award } from 'lucide-react';
import { Review } from '../types';

interface GuestbookReviewsProps {
  onReviewsUpdated?: () => void;
  key?: React.Key;
}

export default function GuestbookReviews({ onReviewsUpdated }: GuestbookReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Form state
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [newReview, setNewReview] = useState({
    name: '',
    rating: 5,
    comment: '',
  });

  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews');
      const data = await response.json();
      if (data.success) {
        setReviews(data.reviews);
      } else {
        setError('Unable to fetch guest comments.');
      }
    } catch (err) {
      console.error('Error loading reviews:', err);
      setError('Reviews database is offline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleStarClick = (num: number) => {
    setNewReview((prev) => ({ ...prev, rating: num }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewReview((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormSuccess(null);
    setFormError(null);

    if (!newReview.name || !newReview.comment) {
      setFormError('Please complete all fields to chronicle your experience.');
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReview),
      });

      const data = await response.json();
      if (data.success) {
        setFormSuccess(data.message);
        setNewReview({ name: '', rating: 5, comment: '' });
        fetchReviews(); // refresh instantly!
        if (onReviewsUpdated) onReviewsUpdated();
        setTimeout(() => setShowForm(false), 2500);
      } else {
        setFormError(data.error || 'Failed to file your experiences.');
      }
    } catch (err) {
      console.error('Submit review failure:', err);
      setFormError('Network server is resting. Try again soon.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-24 bg-luxury-cream text-luxury-charcoal relative">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Block */}
        <div id="reviews-header" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 max-w-7xl mx-auto">
          <div className="max-w-xl">
            <span className="text-[10px] tracking-[0.4em] font-sans font-bold text-gold-500 uppercase bg-gold-100/60 px-3.5 py-1.5 rounded-full border border-gold-300/10 inline-block mb-3">
              Maître D\' Guestbook
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-wide leading-tight">
              Chronicles of Elysium
            </h2>
            <div className="w-16 h-[1.5px] bg-gold-400 my-4" />
            <p className="font-sans text-xs sm:text-sm text-gray-500 font-light tracking-wide leading-relaxed">
              Read verified chronicles written by our fine dining patrons, detailing their bespoke journeys with us.
            </p>
          </div>

          <button
            id="write-review-btn"
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-luxury-slate hover:bg-gold-500 text-gold-300 hover:text-luxury-slate border border-gold-300/30 font-sans tracking-widest text-[10px] uppercase font-bold py-3.5 px-6 rounded-full self-start md:self-end transition-all duration-300 shadow-md"
          >
            <MessageSquarePlus className="w-4 h-4" />
            {showForm ? 'Close Entry Form' : 'Write Guest Review'}
          </button>
        </div>

        {/* Entry Drawer Modal form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              id="review-form-container"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-luxury-sand/30 border border-gold-900/10 rounded-2xl p-6 sm:p-8 mb-12 max-w-2xl mx-auto overflow-hidden"
            >
              <h3 className="font-serif text-xl font-light tracking-wide text-center mb-6 text-luxury-charcoal">
                Transcribe Your Visit
              </h3>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Interactive Golden Star selection */}
                <div className="flex flex-col items-center justify-center gap-1.5 py-2">
                  <span className="text-[9px] font-sans font-bold tracking-widest uppercase text-gray-400">
                    Your Gastronomy Rating
                  </span>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        id={`review-star-[${star}]`}
                        type="button"
                        key={star}
                        onClick={() => handleStarClick(star)}
                        onMouseEnter={() => setHoveredStar(star)}
                        onMouseLeave={() => setHoveredStar(null)}
                        className="p-1 focus:outline-none transition-transform hover:scale-125"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            (hoveredStar !== null ? star <= hoveredStar : star <= newReview.rating)
                              ? 'fill-gold-400 text-gold-400 shadow-sm'
                              : 'text-gray-300 hover:text-gold-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <input
                    id="review-form-name"
                    type="text"
                    name="name"
                    required
                    placeholder="Your Name (E.g. Lord Sterling)"
                    value={newReview.name}
                    onChange={handleInputChange}
                    className="w-full bg-white border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                  />

                  <textarea
                    id="review-form-comment"
                    name="comment"
                    required
                    rows={3}
                    placeholder="Pen down details of your tasting courses, service dynamics, wine pairings, or ambient vibes..."
                    value={newReview.comment}
                    onChange={handleInputChange}
                    className="w-full bg-white border border-gold-900/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide"
                  />
                </div>

                {/* Confirm messages */}
                {formSuccess && (
                  <div id="review-success" className="p-4 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl flex items-center gap-2.5 text-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                {formError && (
                  <div id="review-error" className="p-4 bg-red-50 border border-red-150 text-red-800 rounded-xl text-xs">
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  id="review-form-submit"
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 bg-luxury-slate hover:bg-gold-500 hover:text-luxury-slate text-white text-xs font-sans tracking-widest font-bold uppercase rounded-xl transition-all"
                >
                  {submitting ? 'Transcribing chronicles...' : 'Seal Guestbook Chronicle'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Display Reviews Container */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gold-500" />
          </div>
        ) : error ? (
          <p className="text-center text-xs text-red-600 italic font-sans py-12">{error}</p>
        ) : reviews.length === 0 ? (
          <p className="text-center text-xs text-gray-400 italic font-sans py-12">No guestbooks recorded yet. Be the elite first.</p>
        ) : (
          <div id="reviews-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map((rev, index) => {
              // Extract initials for customized monogram placeholder
              const initials = rev.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

              return (
                <motion.div
                  id={`review-card-[${rev.id}]`}
                  key={rev.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white border border-gold-900/5 rounded-2xl p-8 relative shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Elegant quotes graphic */}
                  <Quote className="w-8 h-8 text-gold-100 absolute top-5 right-5 fill-none" />

                  <div>
                    {/* Stars render */}
                    <div className="flex gap-1 mb-5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-gray-100 fill-none'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="font-sans text-[11.5px] text-gray-600 tracking-wide leading-relaxed font-light mb-6 italic">
                      "{rev.comment}"
                    </p>
                  </div>

                  {/* Patron monogram & metadata profile bottom */}
                  <div className="flex items-center gap-3.5 pt-4 border-t border-gold-900/5 mt-auto">
                    <div className="w-9 h-9 rounded-full bg-gold-50/75 border border-gold-400/20 text-gold-700 text-xs font-mono font-bold flex items-center justify-center shrink-0 shadow-sm">
                      {initials || 'G'}
                    </div>

                    <div>
                      <h4 className="font-serif text-sm font-medium text-luxury-charcoal">
                        {rev.name}
                      </h4>
                      <p className="text-[9px] font-sans tracking-wide text-gray-400 font-light mt-0.5 uppercase">
                        Patron Visit • <span className="font-mono">{rev.date}</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
