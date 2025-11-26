// app/components/Footer.tsx
import Link from 'next/link';
import React from 'react';

export default function SubFooter() {
  return (
    <footer className="tracking-wide px-6 sm:px-12 pt-12 pb-8 text-sm bg-purple-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Left column */}
          <div className="lg:max-w-sm max-w-lg w-full">
            <Link href="/" className="inline-block">
              <img
                src="https://readymadeui.com/readymadeui.svg"
                alt="logo"
                className="w-32"
                loading="lazy"
              />
            </Link>

            <ul className="mt-6 flex space-x-4" aria-label="Social links">
              <li>
                <a href="#" aria-label="Facebook" className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lightPurple hover:opacity-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="fill-current text-darkPurple w-6 h-6" viewBox="0 0 49.652 49.652" role="img" aria-hidden>
                    <path d="M24.826 0C11.137 0 0 11.137 0 24.826c0 13.688 11.137 24.826 24.826 24.826 13.688 0 24.826-11.138 24.826-24.826C49.652 11.137 38.516 0 24.826 0zM31 25.7h-4.039v14.396h-5.985V25.7h-2.845v-5.088h2.845v-3.291c0-2.357 1.12-6.04 6.04-6.04l4.435.017v4.939h-3.219c-.524 0-1.269.262-1.269 1.386v2.99h4.56z" />
                  </svg>
                </a>
              </li>

              <li>
                <a href="#" aria-label="LinkedIn" className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lightPurple hover:opacity-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 112.196 112.196" role="img" aria-hidden>
                    <circle cx="56.098" cy="56.097" r="56.098" fill="#007ab9" />
                    <path fill="#fff" d="M89.616 60.611v23.128H76.207V62.161c0-5.418-1.936-9.118-6.791-9.118-3.705 0-5.906 2.491-6.878 4.903-.353.862-.444 2.059-.444 3.268v22.524h-13.41s.18-36.546 0-40.329h13.411v5.715c-.027.045-.065.089-.089.132h.089v-.132c1.782-2.742 4.96-6.662 12.085-6.662 8.822 0 15.436 5.764 15.436 18.149zm-54.96-36.642c-4.587 0-7.588 3.011-7.588 6.967 0 3.872 2.914 6.97 7.412 6.97h.087c4.677 0 7.585-3.098 7.585-6.97-.089-3.956-2.908-6.967-7.496-6.967zm-6.791 59.77H41.27v-40.33H27.865v40.33z" />
                  </svg>
                </a>
              </li>

              <li>
                <a href="#" aria-label="Instagram" className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lightPurple hover:opacity-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 152 152" role="img" aria-hidden>
                    <linearGradient id="ig-grad-2" x1="22.26" x2="129.74" y1="22.26" y2="129.74" gradientUnits="userSpaceOnUse">
                      <stop offset="0" stopColor="#fae100" />
                      <stop offset=".15" stopColor="#fcb720" />
                      <stop offset=".3" stopColor="#ff7950" />
                      <stop offset=".5" stopColor="#ff1c74" />
                      <stop offset="1" stopColor="#6c1cd1" />
                    </linearGradient>
                    <rect width="152" height="152" fill="url(#ig-grad-2)" rx="76" />
                    <g fill="#fff">
                      <path fill="#ffffff10" d="M133.2 26c-11.08 20.34-26.75 41.32-46.33 60.9S46.31 122.12 26 133.2q-1.91-1.66-3.71-3.46A76 76 0 1 1 129.74 22.26q1.8 1.8 3.46 3.74z" />
                      <path d="M94 36H58a22 22 0 0 0-22 22v36a22 22 0 0 0 22 22h36a22 22 0 0 0 22-22V58a22 22 0 0 0-22-22zm15 54.84A18.16 18.16 0 0 1 90.84 109H61.16A18.16 18.16 0 0 1 43 90.84V61.16A18.16 18.16 0 0 1 61.16 43h29.68A18.16 18.16 0 0 1 109 61.16z" />
                      <path d="m90.59 61.56-.19-.19-.16-.16A20.16 20.16 0 0 0 76 55.33 20.52 20.52 0 0 0 55.62 76a20.75 20.75 0 0 0 6 14.61 20.19 20.19 0 0 0 14.42 6 20.73 20.73 0 0 0 14.55-35.05zM76 89.56A13.56 13.56 0 1 1 89.37 76 13.46 13.46 0 0 1 76 89.56zm26.43-35.18a4.88 4.88 0 0 1-4.85 4.92 4.81 4.81 0 0 1-3.42-1.43 4.93 4.93 0 0 1 3.43-8.39 4.82 4.82 0 0 1 3.09 1.12l.1.1a3.05 3.05 0 0 1 .44.44l.11.12a4.92 4.92 0 0 1 1.1 3.12z" />
                    </g>
                  </svg>
                </a>
              </li>

              <li>
                <a href="#" aria-label="Dribbble" className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lightPurple hover:opacity-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 1227 1227" role="img" aria-hidden>
                    <path d="M613.5 0C274.685 0 0 274.685 0 613.5S274.685 1227 613.5 1227 1227 952.315 1227 613.5 952.315 0 613.5 0z" />
                    <path fill="#fff" d="m680.617 557.98 262.632-305.288h-62.235L652.97 517.77 470.833 252.692H260.759l275.427 400.844-275.427 320.142h62.239l240.82-279.931 192.35 279.931h210.074L680.601 557.98zM345.423 299.545h95.595l440.024 629.411h-95.595z" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>

          {/* Right columns: Services / Platforms / Company */}
          <div className="lg:col-span-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div>
              <h4 className="text-darkPurple font-medium text-base">Services</h4>
              <ul className="mt-6 space-y-4">
                {['Web Development','Pricing','Support','Client Portal','Resources','App Development','UI/UX Design'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-darkPurple text-slate-500 text-sm font-normal">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-darkPurple font-medium text-base">Platforms</h4>
              <ul className="mt-6 space-y-4">
                {['Hubspot','Integration Services','Marketing Glossary','UIPath','Marketo Integration'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-darkPurple text-slate-500 text-sm font-normal">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-darkPurple font-medium text-base">Company</h4>
              <ul className="mt-6 space-y-4">
                {['About us','Careers','Blog','Portfolio'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-darkPurple text-slate-500 text-sm font-normal">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
