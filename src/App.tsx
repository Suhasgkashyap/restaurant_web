/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MenuShowcase from './components/MenuShowcase';
import ReservationForm from './components/ReservationForm';
import GuestbookReviews from './components/GuestbookReviews';
import AdminPortal from './components/AdminPortal';
import { Clock, MapPin, Mail, Phone, Heart, Award, ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedDish, setSelectedDish] = useState<string>('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Trigger subcomponent stats refresh when client bookings change
  const handleDatabaseModified = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  // Scroll listener to update active section indicator dynamically
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'menu', 'reservations', 'reviews', 'admin-portal'];
      const scrollPosition = window.scrollY + 200; // Offset for navbar

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId === 'admin-portal' ? 'hero' : sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectedDishFromMenu = (dishName: string) => {
    setSelectedDish(dishName);
    
    // Smooth scroll to reservations section instantly
    const element = document.getElementById('reservations');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveSection('reservations');
  };

  const handleToggleAdminPortal = () => {
    setIsAdminMode(!isAdminMode);
    
    // If opening portal, scroll smoothly to viewport section
    setTimeout(() => {
      const targetId = !isAdminMode ? 'admin-portal' : 'hero';
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-luxury-cream text-luxury-charcoal flex flex-col font-sans selection:bg-gold-200 selection:text-gold-900">
      {/* Floating Header Navbar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        isAdminMode={isAdminMode}
        onToggleAdmin={handleToggleAdminPortal}
      />

      {/* Main Dynamic Viewport Sections */}
      <main className="flex-grow">
        {/* Section 1: Hero Carousel Presentation */}
        <Hero onNavigateToSection={setActiveSection} />

        {/* Section 2: Gastro Menus Showcase */}
        <MenuShowcase onSelectedDish={handleSelectedDishFromMenu} />

        {/* Section 3: Table Registries and Booking Lookups */}
        <ReservationForm
          preselectedDish={selectedDish}
          key={`res-form-${selectedDish}-${refreshTrigger}`}
          onBookingSuccess={handleDatabaseModified}
        />

        {/* Section 4: Patron Chronicles/Guestbook Reviews */}
        <GuestbookReviews
          key={`reviews-${refreshTrigger}`}
          onReviewsUpdated={handleDatabaseModified}
        />

        {/* Section 5: Staff Registry Administration console (Conditional rendering) */}
        {isAdminMode && (
          <AdminPortal
            key={`admin-portal-${refreshTrigger}`}
            onDatabaseModified={handleDatabaseModified}
            onClosePortal={() => {
              setIsAdminMode(false);
              const element = document.getElementById('hero');
              if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        )}
      </main>

      {/* Elegant Editorial Footer block */}
      <footer className="bg-luxury-slate text-luxury-cream border-t border-gold-900/30 font-sans">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Col 1 Brand message */}
          <div className="col-span-1 md:col-span-5 space-y-6">
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-[0.25em] text-2xl font-bold text-gold-300 uppercase">
                Elysium
              </span>
              <span className="text-[10px] tracking-[0.2em] font-sans font-bold text-gold-400 bg-gold-950/40 px-2.5 py-1 rounded border border-gold-500/20">
                L\'Art de Gastronomie
              </span>
            </div>
            
            <p className="text-[12px] text-luxury-cream/60 leading-relaxed font-light tracking-wide max-w-sm">
              Elysium was founded on the philosophy of culinary honesty. Every ingredient has a geography; every plate has a heritage; every table holds a lifetime memory.
            </p>

            <div className="flex items-center gap-1.5 text-gold-400 font-sans text-[10px] tracking-widest uppercase">
              <Award className="w-4 h-4 fill-gold-400/10 stroke-1" />
              <span>Two Michelin Stars standard. Since 2026.</span>
            </div>
          </div>

          {/* Col 2 Coords info details */}
          <div className="col-span-1 md:col-span-4 space-y-4">
            <h4 className="font-serif text-[15px] font-semibold text-white tracking-wider">
              Restaurant Coordinates
            </h4>

            <div className="space-y-3.5 text-xs text-luxury-cream/75 font-light">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span>428 Elysian Gardens Blvd, Penthouse B, Gate West</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span className="font-mono">+1 (555) 777-1008</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span className="font-mono">arrangements@elysiumfine.com</span>
              </div>
            </div>
          </div>

          {/* Col 3 Timings */}
          <div className="col-span-1 md:col-span-3 space-y-4">
            <h4 className="font-serif text-[15px] font-semibold text-white tracking-wider">
              Operational Hours
            </h4>

            <div className="space-y-2 text-xs text-luxury-cream/75 font-light">
              <div className="flex justify-between border-b border-gold-900/15 pb-1">
                <span>Wednesday — Thursday</span>
                <span className="font-mono text-gold-300">5:00 PM - 11:00 PM</span>
              </div>
              <div className="flex justify-between border-b border-gold-900/15 pb-1">
                <span>Friday — Saturday</span>
                <span className="font-mono text-gold-300">5:00 PM - 11:30 PM</span>
              </div>
              <div className="flex justify-between border-b border-gold-900/15 pb-1">
                <span>Sunday Brunch/Dinner</span>
                <span className="font-mono text-gold-300">4:00 PM - 10:30 PM</span>
              </div>
              <div className="flex justify-between text-white/45 text-[10px]">
                <span>Monday & Tuesday</span>
                <span>[ Closed for Cellar Refurbishment ]</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legal copyright credits block */}
        <div className="bg-luxury-slate border-t border-gold-900/20">
          <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-white/40 tracking-wider uppercase">
            <span>© 2026 Elysium Fine Dining. All Rights Reserved.</span>
            <div className="flex items-center gap-1">
              <span>Made with</span>
              <Heart className="w-3 h-3 text-red-500 fill-red-500/20" />
              <span>for Culinary Connoisseurs</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
