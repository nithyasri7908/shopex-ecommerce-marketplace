import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    subject: 'Order & Shipping Question',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof ContactFormState, string>> = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Please enter at least 10 characters in your message.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
    showToast('Inquiry received (demo confirmation)');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Customer Care
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C] sm:text-4xl">
          Contact SHOPNEX
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Questions about sizing, product specifications, or simulated orders? Send a note below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start gap-3.5">
              <Mail className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">Support Email</h2>
                <p className="mt-1 text-sm text-slate-600">support@shopnex.demo</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start gap-3.5">
              <Phone className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">Phone Desk</h2>
                <p className="mt-1 font-mono text-sm text-slate-600">+1 (415) 555-0148</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">Showroom Office</h2>
                <p className="mt-1 text-sm text-slate-600">
                  420 Market Street, Suite 310, San Francisco, CA 94105
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start gap-3.5">
              <Clock className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">Support Hours</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Monday – Friday, 9:00 AM – 6:00 PM PST
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-[#0B192C]">
                Message Logged
              </h2>
              <p className="mt-2 mx-auto max-w-md text-sm text-slate-600">
                Thanks, {form.name}. Your inquiry has been recorded in this interactive demo session. No external email was transmitted.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({
                    name: '',
                    email: '',
                    subject: 'Order & Shipping Question',
                    message: '',
                  });
                }}
                className="mt-6 h-10 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B192C]">
                Send Us a Message
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: undefined });
                    }}
                    placeholder="Taylor Reed"
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    placeholder="taylor@example.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700">
                  Topic
                </label>
                <select
                  id="contact-subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option>Order & Shipping Question</option>
                  <option>Product Specifications</option>
                  <option>Returns & Warranty</option>
                  <option>General Feedback</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: undefined });
                  }}
                  placeholder="How can we help?"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="h-11 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
