/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Clock, Star, MapPin } from 'lucide-react';

interface HeroProps {
  onNavigateToSection: (sectionId: string) => void;
}

const HERO_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1600&q=80',
    title: 'Elysium Culinary Artistry',
    subtitle: 'Where modern culinary science meets the classic traditions of heritage gastronomy.',
  },
  {
    url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80',
    title: 'Indulge In Heritage Culinary',
    subtitle: 'Every plate tells an ancient origin story, curated with seasonal, local organic ingredients.',
  },
  {
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80',
    title: 'Sensory Symphony',
    subtitle: 'An intimate dining experience orchestrated to awaken every sense and delight the soul.',
  }
];

export default function Hero({ onNavigateToSection }: HeroProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleActionClick = (targetId: string) => {
    onNavigateToSection(targetId);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="hero-section" className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden bg-black text-white">
      {/* Background Slides */}
      <div id="hero-carousel-container" className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentImageIndex}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.65, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMAGES[currentImageIndex].url})` }}
          />
        </AnimatePresence>
        {/* Soft overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-cream via-black/40 to-black/75 z-10" />
      </div>

      {/* Main Hero Content */}
      <div id="hero-content" className="relative z-20 max-w-5xl mx-auto px-6 text-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="flex flex-col items-center"
        >
          {/* Michelin Star Badge Style */}
          <div className="flex items-center gap-1.5 mb-6 text-gold-300 font-sans text-xs tracking-[0.3em] uppercase py-1 px-3 border border-gold-300/25 bg-gold-950/20 rounded-full">
            <Star className="w-3.5 h-3.5 fill-gold-300 stroke-none" />
            <span className="font-semibold text-[10px]">Two Michelin Star Standard</span>
            <Star className="w-3.5 h-3.5 fill-gold-300 stroke-none" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light tracking-wide leading-tight mb-6">
            Elysium
          </h1>

          <AnimatePresence mode="wait">
            <motion.p
              key={currentImageIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.8 }}
              className="font-serif italic text-lg sm:text-xl md:text-2xl text-gold-200/90 max-w-2xl mb-8 font-light"
            >
              {HERO_IMAGES[currentImageIndex].title}
            </motion.p>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`desc-${currentImageIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="font-sans text-xs sm:text-sm text-luxury-cream/80 max-w-xl mb-12 tracking-wide font-light leading-relaxed"
            >
              {HERO_IMAGES[currentImageIndex].subtitle}
            </motion.p>
          </AnimatePresence>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-5 items-center justify-center">
            <button
              id="hero-book-btn"
              onClick={() => handleActionClick('reservations')}
              className="group relative flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-luxury-slate font-sans tracking-widest text-xs uppercase font-bold px-8 py-4 rounded shadow-lg hover:from-gold-300 hover:to-gold-400 transition-all duration-300 hover:scale-105"
            >
              Reserve Table
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              id="hero-menu-btn"
              onClick={() => handleActionClick('menu')}
              className="flex items-center gap-2 bg-transparent border border-gold-300/40 text-gold-300 font-sans tracking-widest text-xs uppercase font-semibold px-8 py-4 rounded hover:bg-gold-500/10 hover:border-gold-300 transition-all duration-300"
            >
              Explore Menu
            </button>
          </div>
        </motion.div>
      </div>

      {/* Floating Info Footnote */}
      <div id="hero-floating-info" className="absolute bottom-8 left-6 right-6 z-25 hidden lg:flex items-center justify-between pointer-events-none max-w-7xl mx-auto text-white/50 text-xs font-sans font-light tracking-wider uppercase">
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-white/5">
          <Clock className="w-4 h-4 text-gold-400" />
          <span>Wed—Sun: 5:00 PM - 11:30 PM | Mon-Tue Closed</span>
        </div>
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-white/5">
          <MapPin className="w-4 h-4 text-gold-400" />
          <span>428 Elysian Gardens Blvd, Penthouse Penthouse B</span>
        </div>
      </div>
    </div>
  );
}
