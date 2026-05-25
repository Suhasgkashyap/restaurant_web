/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ShieldAlert, Award, Menu as MenuIcon, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  isAdminMode: boolean;
  onToggleAdmin: () => void;
}

export default function Navbar({ activeSection, onNavigate, isAdminMode, onToggleAdmin }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'hero', label: 'Elysium' },
    { id: 'menu', label: 'The Menu' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'reviews', label: 'Maître D\' Reviews' },
  ];

  const handleItemClick = (sectionId: string) => {
    onNavigate(sectionId);
    setIsMobileMenuOpen(false);
    
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      id="navbar-root"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-luxury-slate/95 backdrop-blur-md shadow-lg border-b border-gold-900/20 py-3 text-luxury-cream'
          : 'bg-gradient-to-b from-black/60 to-transparent py-5 text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div id="nav-brand" className="cursor-pointer flex items-center gap-2" onClick={() => handleItemClick('hero')}>
          <span className="font-serif tracking-[0.25em] text-xl font-bold text-gold-300 hover:text-gold-200 transition-colors uppercase">
            Elysium
          </span>
          <span className="text-[9px] tracking-[0.3em] font-sans font-medium text-gold-400 bg-gold-950/40 px-1.5 py-0.5 rounded border border-gold-500/20 hidden sm:inline-block">
            Fine Dining
          </span>
        </div>

        {/* Desktop Links */}
        <div id="nav-links" className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              id={`nav-link-${item.id}`}
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`font-sans tracking-widest text-[11px] uppercase font-semibold transition-all duration-300 relative py-1 ${
                activeSection === item.id 
                  ? 'text-gold-300 font-bold' 
                  : 'text-luxury-cream/80 hover:text-gold-200'
              }`}
            >
              {item.label}
              {activeSection === item.id && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-400"
                  transition={{ duration: 0.3 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Buttons right section */}
        <div id="nav-actions" className="hidden md:flex items-center gap-4">
          <button
            id="nav-btn-admin"
            onClick={onToggleAdmin}
            className={`flex items-center gap-2 text-xs tracking-wider uppercase font-semibold border px-4 py-1.5 rounded transition-all duration-300 ${
              isAdminMode
                ? 'bg-gold-500 border-gold-400 text-luxury-slate hover:bg-gold-400 font-bold'
                : 'border-gold-300/30 text-gold-300 hover:border-gold-300 hover:bg-gold-500/10'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {isAdminMode ? 'Maître D\' Panel' : 'Staff Portal'}
          </button>

          <button
            id="nav-btn-reserve"
            onClick={() => handleItemClick('reservations')}
            className="flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-slate font-sans tracking-wider text-[11px] uppercase font-bold px-5 py-2' rounded shadow-md hover:from-gold-400 hover:to-gold-500 transition-all duration-300 px-5 py-2.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            Reserve Table
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            id="nav-btn-admin-mobile"
            onClick={onToggleAdmin}
            className={`p-1.5 rounded border transition-colors ${
              isAdminMode ? 'bg-gold-500 border-gold-400 text-luxury-slate' : 'border-gold-500/20 text-gold-300'
            }`}
            title="Registry Panel"
          >
            <ShieldAlert className="w-4 h-4" />
          </button>
          <button
            id="nav-mobile-hamburger"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 text-gold-300 hover:text-gold-100 transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="nav-mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden bg-luxury-slate border-b border-gold-900/30"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navItems.map((item) => (
                <button
                  id={`nav-link-mobile-${item.id}`}
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`text-left font-sans tracking-widest text-[12px] uppercase py-2 border-b border-gold-950/20 ${
                    activeSection === item.id ? 'text-gold-300 font-bold' : 'text-luxury-cream/80'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  id="nav-btn-admin-mobile-drawer"
                  onClick={() => {
                    onToggleAdmin();
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-center gap-2 text-xs tracking-wider uppercase font-semibold border py-2.5 rounded transition-all ${
                    isAdminMode
                      ? 'bg-gold-500 border-gold-400 text-luxury-slate'
                      : 'border-gold-500/30 text-gold-300'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  {isAdminMode ? 'Maître D\' Panel Active' : 'Staff Portal'}
                </button>
                <button
                  id="nav-btn-reserve-mobile"
                  onClick={() => handleItemClick('reservations')}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-slate font-sans tracking-wider text-[11px] uppercase font-bold py-2.5 rounded shadow-md"
                >
                  <Calendar className="w-4 h-4" />
                  Book A Table
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
