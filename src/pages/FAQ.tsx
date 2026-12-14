import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FAQ_ITEMS } from '../data/faq';

export default function FAQ() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Help Center
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C] sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Answers about shipping thresholds, returns, demo authentication, and local browser persistence.
        </p>
      </div>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    {item.category}
                  </p>
                  <h2 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                    {item.question}
                  </h2>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" aria-hidden="true" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:flex sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0B192C]">
            Still have a question?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Reach out to our customer care team anytime.
          </p>
        </div>
        <Link
          to="/contact"
          className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors sm:mt-0"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
