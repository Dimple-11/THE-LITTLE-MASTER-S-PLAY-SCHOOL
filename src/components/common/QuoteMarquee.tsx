import React from 'react';
import { Sparkles } from 'lucide-react';

const quotes = [
  'Childhood is where curiosity learns to fly.',
  'Every little question is a big step forward.',
  'Play is the language children use to understand the world.',
  'Creativity grows when little hands are free to explore.',
  'Happy memories are the roots of confident learners.',
  'A curious child today becomes a lifelong learner tomorrow.',
  'Warmth, wonder and play make learning feel like home.',
];

export const QuoteMarquee: React.FC = () => {
  return (
    <section
      aria-label="Inspirational messages about childhood and learning"
      className="relative overflow-hidden bg-gradient-to-r from-brand-yellow/30 via-brand-peach/50 to-brand-yellow/30 border-y-2 border-brand-orange/25 py-4"
    >
      <div className="absolute inset-0 bg-dots opacity-20 pointer-events-none" aria-hidden="true" />

      {/* Moving track: duplicated for a seamless loop */}
      <div className="relative flex w-max animate-marquee" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center flex-shrink-0">
            {quotes.map((quote, i) => (
              <span key={`${copy}-${i}`} className="flex items-center whitespace-nowrap px-6">
                <Sparkles className="w-4 h-4 text-brand-orange mr-3 flex-shrink-0" />
                <span className="font-bubble text-sm md:text-base text-brand-brown font-semibold">{quote}</span>
                <span className="ml-6 text-brand-deepOrange">★</span>
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Static alternative for reduced motion / assistive tech */}
      <div className="sr-only">
        <ul>
          {quotes.map((quote, i) => (
            <li key={i}>{quote}</li>
          ))}
        </ul>
      </div>
      <div className="reduced-motion-static hidden px-6 text-center font-bubble text-sm text-brand-brown font-semibold">
        “Childhood is where curiosity learns to fly.” · “Play is the language children use to understand the world.”
      </div>
    </section>
  );
};
