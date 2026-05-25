/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Sparkles, Flame, Check, Info, Award, Leaf } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuShowcaseProps {
  onSelectedDish?: (dishName: string) => void;
}

export default function MenuShowcase({ onSelectedDish }: MenuShowcaseProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [storyDish, setStoryDish] = useState<MenuItem | null>(null);

  useEffect(() => {
    async function fetchMenu() {
      try {
        setLoading(true);
        const response = await fetch('/api/menu');
        const data = await response.json();
        if (data.success) {
          setMenuItems(data.menu);
        } else {
          setError('Failed to fetch the elite menu.');
        }
      } catch (err) {
        console.error('Error loading menu:', err);
        setError('Connection failure on menu servers.');
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  const categories = [
    { id: 'all', label: 'Complete Collection' },
    { id: 'starters', label: 'Hors D\'oeuvres' },
    { id: 'mains', label: 'Entrées Principales' },
    { id: 'desserts', label: 'Le Fin/Desserts' },
    { id: 'beverages', label: 'Nectar & Spirits' },
  ];

  // Distinct tags collected from our premium menu
  const availableTags = ['Chef\'s Special', 'Signature', 'Vegan', 'Vegetarian', 'Gluten-Free', 'Nut-Free', 'Organic'];

  const filteredItems = menuItems.filter((item) => {
    const categoryMatch = selectedCategory === 'all' || item.category === selectedCategory;
    const searchMatch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const tagMatch = !selectedTag || item.tags.includes(selectedTag);
    return categoryMatch && searchMatch && tagMatch;
  });

  return (
    <section id="menu" className="py-24 bg-luxury-cream text-luxury-charcoal relative">
      {/* Decorative fine-line grid background */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-luxury-sand/50 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Editorial Title Section */}
        <div id="menu-header" className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-[0.4em] font-sans font-bold text-gold-500 uppercase bg-gold-100/60 px-3.5 py-1.5 rounded-full border border-gold-300/10 inline-block mb-3">
            La Route Gastronomique
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-wide leading-tight mb-4">
            The Culinary Assemblage
          </h2>
          <div className="w-16 h-[1.5px] bg-gold-400 mx-auto my-5" />
          <p className="font-sans text-xs sm:text-sm text-gray-500 font-light tracking-wide max-w-lg mx-auto leading-relaxed">
            Crafted daily under our Chef de Cuisine, each creation binds organic components with technical mastery, celebrating modern gastronomy.
          </p>
        </div>

        {/* Filter Toolbar controls */}
        <div id="menu-controls" className="bg-luxury-sand/40 border border-gold-900/10 rounded-2xl p-6 sm:p-8 mb-12 shadow-sm">
          {/* Categories Horizontal scrolling */}
          <div className="flex overflow-x-auto gap-3 pb-4 no-scrollbar scroll-smooth items-center border-b border-gold-900/10 mb-6">
            {categories.map((cat) => (
              <button
                id={`menu-cat-btn-${cat.id}`}
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  // Clear tag focus on main navigation change to feel seamless
                  setSelectedTag(null);
                }}
                className={`py-2 px-5 text-[11px] font-sans uppercase font-bold tracking-widest rounded-full transition-all duration-300 shrink-0 select-none ${
                  selectedCategory === cat.id
                    ? 'bg-luxury-charcoal text-white shadow-md'
                    : 'bg-white hover:bg-gold-50 text-gray-600 border border-gold-900/5 hover:border-gold-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col md:flex-row gap-5 items-center justify-between">
            {/* Search Input bar */}
            <div className="w-full md:max-w-md relative">
              <Search className="w-4 h-4 text-gold-500 absolute left-4.5 top-1/2 -translate-y-1/2" />
              <input
                id="menu-search-input"
                type="text"
                placeholder="Exquisite Truffles, Sea Bass, Cognac..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-5 py-3 rounded-full bg-white text-xs border border-gold-900/10 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 font-sans tracking-wide transition-all shadow-inner"
              />
            </div>

            {/* Specialty tag buttons */}
            <div className="flex flex-wrap gap-2 justify-center items-center">
              <span className="text-[10px] font-sans tracking-widest text-gray-400 uppercase mr-1">
                Filter:
              </span>
              {availableTags.map((tag) => (
                <button
                  id={`menu-tag-btn-${tag}`}
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`py-1.5 px-3 rounded-full text-[10px] font-sans font-medium tracking-wider transition-colors shrink-0 ${
                    selectedTag === tag
                      ? 'bg-gold-500/20 text-gold-800 border border-gold-400 font-semibold'
                      : 'bg-white/60 text-gray-500 hover:text-gray-900 border border-gold-900/5'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Display state */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gold-500" />
            <p className="mt-4 text-xs font-sans text-gray-400 tracking-widest uppercase">
              Assembling the Culinary Canvas...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-red-50 rounded-2xl border border-red-200/50 max-w-md mx-auto">
            <span className="text-lg">🛎️</span>
            <p className="text-xs font-sans font-semibold text-red-600 tracking-wide mt-2">
              {error}
            </p>
            <p className="text-gray-400 text-[10px] mt-1 font-sans">
              Our wine cellars and menus are resting. Please reload.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-24 bg-luxury-sand/20 rounded-2xl border border-gold-900/5">
            <p className="font-serif italic text-lg text-gray-400">
              No creations match your selected filter parameters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedTag(null);
              }}
              className="mt-4 text-xs font-sans uppercase tracking-[0.2em] font-semibold text-gold-500 hover:text-gold-600 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Bento-style luxury Menu Grid */
          <motion.div
            id="menu-grid"
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  key={item.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-gold-900/5 hover:border-gold-300/40 shadow-sm hover:shadow-lg transition-all duration-500 flex flex-col h-full"
                >
                  {/* Photo Container */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Elite Tag highlights overlay */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                      {item.tags.filter(t => ['Signature', 'Chef\'s Special'].includes(t)).map((tag) => (
                        <span
                          key={tag}
                          className="flex items-center gap-1 bg-luxury-charcoal/90 backdrop-blur-sm text-gold-300 text-[9px] font-sans font-bold tracking-widest uppercase px-2.5 py-1 rounded"
                        >
                          <Award className="w-3 h-3 text-gold-300 fill-gold-300/10" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Calories counter */}
                    {item.calories && (
                      <span className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white/95 text-[9px] font-mono tracking-wider px-2 py-1 rounded">
                        {item.calories} KCAL
                      </span>
                    )}
                  </div>

                  {/* Text Description Content */}
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-serif text-lg font-medium text-luxury-charcoal group-hover:text-gold-600 transition-colors">
                          {item.name}
                        </h3>
                        <span className="font-mono text-sm font-semibold text-gold-500 bg-gold-50 px-2 py-0.5 rounded border border-gold-100">
                          ${item.price}
                        </span>
                      </div>

                      <p className="font-sans text-[11.5px] text-gray-500 tracking-wide leading-relaxed font-light mb-4">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gold-900/5 flex items-center justify-between">
                      {/* Dietary indicators inside listing */}
                      <div className="flex flex-wrap gap-1">
                        {item.tags.filter(t => !['Signature', 'Chef\'s Special'].includes(t)).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className={`text-[8px] font-sans uppercase font-medium px-2 py-0.5 rounded ${
                              tag === 'Vegan' || tag === 'Vegetarian'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gold-50/50 text-gold-700'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Interactive Button */}
                      <button
                        onClick={() => {
                          setStoryDish(item);
                          if (onSelectedDish) onSelectedDish(item.name);
                        }}
                        className="text-[9px] font-sans uppercase tracking-widest font-bold text-luxury-charcoal/40 hover:text-gold-500 transition-colors flex items-center gap-1 group-hover:text-gold-600"
                      >
                        Gastronomy Story
                        <Info className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Story Lightbox Modal */}
      <AnimatePresence>
        {storyDish && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-6">
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setStoryDish(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative bg-white text-luxury-charcoal max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl z-10 border border-gold-400"
            >
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Left image banner split */}
                <div className="relative h-48 md:h-full min-h-[250px] bg-gray-100">
                  <img
                    src={storyDish.image}
                    alt={storyDish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent md:hidden" />
                </div>

                {/* Right story copy block */}
                <div className="p-8 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] tracking-[0.3em] font-sans font-extrabold text-gold-500 uppercase block mb-1">
                      {storyDish.category}
                    </span>
                    <h3 className="font-serif text-2xl font-normal tracking-wide mb-3">
                      {storyDish.name}
                    </h3>

                    <div className="border-b border-gold-400/20 w-12 pb-3 mb-4 flex items-center gap-2">
                      <span className="font-mono text-lg font-semibold text-gold-500">${storyDish.price}</span>
                      {storyDish.calories && <span className="font-mono text-[9px] text-gray-400 font-light">| {storyDish.calories} KCAL</span>}
                    </div>

                    <p className="font-sans text-[11px] text-gray-500 tracking-wide leading-relaxed font-light mb-4 italic">
                      "Each aspect of this culinary formulation is assembled matching elements of contrasting chemistry, serving a narrative of seasonal evolution."
                    </p>

                    <div className="space-y-2 mt-4 text-[10px] font-sans text-gray-600 tracking-wide">
                      <h4 className="font-bold text-gray-800 uppercase text-[9px] tracking-wider mb-1">Composition & Allergens:</h4>
                      <p><strong className="text-gold-600">Origin:</strong> Sustainably sourced artisanal, state farms.</p>
                      <p><strong className="text-gold-600">Allergens:</strong> {storyDish.tags.includes('Nut-Free') ? 'Contains no nuts' : 'May contain trace almonds/hazelnuts'}.</p>
                      <p><strong className="text-gold-600">Features:</strong> {storyDish.tags.join(', ')}.</p>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      id="close-story-modal"
                      onClick={() => setStoryDish(null)}
                      className="bg-luxury-charcoal text-white text-[10px] font-sans tracking-[0.2em] uppercase font-bold py-2.5 px-6 rounded-full hover:bg-gold-500 hover:text-luxury-slate transition-colors"
                    >
                      Return to Selection
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
