'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AiFillStar } from 'react-icons/ai';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

type Review = {
  id: string;
  name: string;
  role: string;
  company?: string;
  avatar?: string;
  rating: number;
  quote: string;
};

const REVIEWS: Review[] = [
  {
    id: 'r1',
    name: 'Aisha Khan',
    role: 'Marketing Specialist',
    company: 'BrightWave',
    avatar: '/avatars/aisha.jpg',
    rating: 5,
    quote:
      "I used the Executive template and the AI tips. Within two weeks I got three interview calls and then an offer. This tool really works!",
  },
  {
    id: 'r2',
    name: 'Bilal Ahmed',
    role: 'Software Engineer',
    company: 'TechLoft',
    avatar: '/avatars/bilal.jpg',
    rating: 5,
    quote:
      "I updated my resume in one night using the Modern Pro template. I applied and got a job offer in a week. Highly recommend!",
  },
  {
    id: 'r3',
    name: 'Sana Mir',
    role: 'Graphic Designer',
    company: 'Studio Noon',
    avatar: '/avatars/sana.jpg',
    rating: 5,
    quote:
      "The design matched my portfolio and looked so professional. I shared it with clients and now I get more freelance work.",
  },
  {
    id: 'r4',
    name: 'Omar Raza',
    role: 'Data Analyst',
    company: 'InsightGrid',
    avatar: '/avatars/omar.jpg',
    rating: 5,
    quote:
      "I saved my resume in the cloud and edited it on my phone. Before my interview I made a quick change and got the job. Fast and easy.",
  },
];

export default function ReviewsUniqueResponsive(){
  const [active, setActive] = useState(0);
  const length = REVIEWS.length;
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function prev() {
    setActive((a) => (a - 1 + length) % length);
  }
  function next() {
    setActive((a) => (a + 1) % length);
  }

  // mobile swipe
  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx > 40) prev();
    if (dx < -40) next();
    touchStartX.current = null;
  }

  const activeReview = REVIEWS[active];

  return (
    <section className="bg-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="font-body font-semibold text-2xl sm:text-3xl md:text-4xl text-darkPurple">
            Trusted by professionals, loved for results
          </h2>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Short stories from people who used our templates and found success.
          </p>
        </div>

        <div
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start"
        >
          {/* LEFT: Highlight card */}
          <div className="order-1 lg:order-1">
            <div className="glass-card p-6 sm:p-8 rounded-2xl shadow-xl hover:scale-[1.01] transition-transform">
              <div className="flex items-start gap-4">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden ring-2 ring-white/60 shadow-sm bg-lightPurple">
                  {activeReview.avatar ? (
                    <Image
                      src={activeReview.avatar}
                      alt={activeReview.name}
                      width={80}
                      height={80}
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-darkPurple font-semibold">
                      {activeReview.name.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="md:flex-row flex-col items-center justify-between gap-4">
                    <div>
                      <p className="text-base sm:text-lg font-semibold text-darkPurple">
                        {activeReview.name}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {activeReview.role}
                        {activeReview.company ? ` • ${activeReview.company}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <AiFillStar key={i} className={`w-4 h-4 ${i < activeReview.rating ? 'text-yellow-400' : 'text-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm sm:text-[14px] text-gray-800 leading-relaxed">{activeReview.quote}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={`/editor?template=${activeReview.id}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-linear-to-r from-darkPurple to-[#3b1f79] text-white text-sm font-medium shadow-sm"
                      aria-label={`Build resume using ${activeReview.name}'s template`}
                    >
                      Build Resume
                    </a>

                    <button onClick={prev} aria-label="Previous review" className="p-2 rounded-md bg-white/90 ring-1 ring-white/60">
                      <FiChevronLeft className="w-5 h-5 text-darkPurple" />
                    </button>
                    <button onClick={next} aria-label="Next review" className="p-2 rounded-md bg-white/90 ring-1 ring-white/60">
                      <FiChevronRight className="w-5 h-5 text-darkPurple" />
                    </button>
                  </div>

                  {/* satisfaction bar */}
                  <div className="mt-4">
                    <div className="text-xs text-gray-500 mb-1">Satisfaction</div>
                    <div className="w-full bg-white/60 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-linear-to-r from-[#ffd166] to-[#ff9a66] transition-all mt-2 md:mt-0"
                        style={{ width: `${(activeReview.rating / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Desktop staggered grid */}
          <div className="hidden lg:grid grid-cols-2 gap-6 order-2">
            {REVIEWS.map((r, i) => (
              <button
                key={r.id}
                onClick={() => setActive(i)}
                className={`relative text-left rounded-2xl p-4 transition-transform transform hover:-translate-y-2 focus:outline-none focus:ring-2 focus:ring-darkPurple ${
                  i === 0 ? 'stagger-1' : i === 1 ? 'stagger-2' : i === 2 ? 'stagger-3' : 'stagger-4'
                } ${active === i ? 'scale-[1.03] ring-2 ring-darkPurple bg-white' : 'bg-white/95'}`}
                aria-pressed={active === i}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-lightPurple flex items-center justify-center">
                    {r.avatar ? (
                      <Image src={r.avatar} alt={r.name} width={40} height={40} className="object-cover" />
                    ) : (
                      <div className="text-darkPurple font-semibold">{r.name.charAt(0)}</div>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold text-darkPurple">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.role}</p>

                    <p className="mt-2 text-sm text-gray-700 line-clamp-3">{r.quote}</p>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, k) => (
                          <AiFillStar key={k} className={`w-3 h-3 ${k < r.rating ? 'text-yellow-400' : 'text-gray-200'}`} />
                        ))}
                      </div>
                      <div className="text-xs text-gray-400">{r.company}</div>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Mobile: compact horizontal snap list (replaces long vertical list) */}
          <div className="lg:hidden order-3 mt-2">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory py-2 touch-pan-x">
              {REVIEWS.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setActive(i)}
                  className={`snap-start shrink-0 w-64 h-36 rounded-xl p-3 bg-white/95 shadow-sm ${active === i ? 'ring-2 ring-darkPurple' : ''}`}
                >
                  <div className="flex items-start gap-3 h-full">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-lightPurple flex items-center justify-center">
                      {r.avatar ? (
                        <Image src={r.avatar} alt={r.name} width={48} height={48} className="object-cover" />
                      ) : (
                        <div className="text-darkPurple font-semibold">{r.name.charAt(0)}</div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-sm font-semibold text-darkPurple">{r.name}</p>
                        <p className="text-xs text-gray-500">{r.role}</p>
                      </div>

                      <p className="mt-1 text-sm text-gray-700 line-clamp-2">{r.quote}</p>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center">
                          {Array.from({ length: 5 }).map((_, k) => (
                            <AiFillStar key={k} className={`w-3 h-3 ${k < r.rating ? 'text-yellow-400' : 'text-gray-200'}`} />
                          ))}
                        </div>
                        <div className="text-xs text-gray-400">{r.company}</div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* mobile pager dots */}
            <div className="mt-3 flex items-center justify-center gap-2">
              {REVIEWS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`w-8 h-2 rounded-full transition-all ${i === active ? 'bg-darkPurple' : 'bg-white/60'}`}
                  aria-label={`Go to review ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
