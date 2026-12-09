import React from "react";

// Local-language audio the programme plans for Ghana. Say "in preparation" until approved recordings exist.
const AUDIO = ["Twi", "Fante", "Wassa"];

function AudioIcon() {
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xs bg-leaf text-white">
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 8v4M6.5 5v10M10 7v6M13.5 3v14M17 8v4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function LanguageSection() {
  return (
    <section
      id="languages"
      aria-labelledby="languages-heading"
      className="mx-3 rounded-xs bg-surface px-5 py-16 md:mx-4 md:px-8 md:py-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_32.5rem] lg:gap-16">
        <div className="min-w-0">
          <h2 id="languages-heading" className="section-heading text-ink">
            Learn in the language you think in.
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel">
            Lesson text first, with audio in local languages where it&rsquo;s ready, starting with Twi, Fante
            and Wassa in Ghana.
          </p>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-steel">
            Your country&rsquo;s laws and your examples, in every lesson. Starting in Ghana, with pilots in DR
            Congo, Zambia and Zimbabwe.
          </p>
        </div>

        <div className="min-w-0 border border-line bg-white">
          <p className="border-b border-line px-6 py-4 text-sm text-steel">Audio languages in Ghana</p>
          <ul>
            {AUDIO.map((lang) => (
              <li key={lang} className="flex items-center gap-4 border-b border-line px-6 py-5">
                <AudioIcon />
                <span className="flex-1 text-lg font-medium text-ink">{lang}</span>
                <span className="text-sm text-steel">In preparation</span>
              </li>
            ))}
          </ul>
          <p className="px-6 py-5 text-[15px] text-steel">English text on every lesson</p>
        </div>
      </div>
    </section>
  );
}
