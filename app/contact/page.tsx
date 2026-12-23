"use client";

import React, { useState } from "react";
import { WaveDivider } from "@/components/WaveDivider";
import { FaqSection } from "@/components/FaqSection";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Order Support");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Please enter your name.";
    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message =
        "Please write a short message (at least 10 characters).";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9f6]">
      {/* Header Band with Wave */}
      <section className="relative bg-[#0c1710] px-6 pt-36 pb-24 text-[#f4f1ea] lg:px-10">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#34d399]">
            Contact
          </span>
          <h1 className="mt-4 font-editorial text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            We read every note.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#b7c6bc]">
            Questions about an order, digital downloads, or bulk copies for your
            team? Send us a message and we will reply within one business day.
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0">
          <WaveDivider fillColor="#f7f9f6" variant="crest" />
        </div>
      </section>

      {/* Main Content */}
      <section className="px-6 py-16 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-3xl border border-[#112217]/10 bg-white p-7 shadow-[0_6px_24px_rgba(12,23,16,0.04)] sm:p-10 lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2eb86b]/15 text-[#173121]">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#112217]">
                  Message Received
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4b5d52]">
                  Thank you for writing to Swathi Books. Our reader support desk
                  will respond within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-press mt-6 inline-flex h-11 items-center rounded-full bg-[#193624] px-6 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#224730]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <span className="inline-block rounded-full bg-[#193624]/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#193624]">
                    Write to Us
                  </span>
                  <h2 className="mt-3 font-editorial text-3xl font-semibold text-[#112217]">
                    Send a Message
                  </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#112217]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-2 h-12 w-full rounded-xl border border-[#112217]/15 bg-[#f7f9f6] px-4 text-sm text-[#112217] focus:border-[#193624] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-red-700">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#112217]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.example"
                      className="mt-2 h-12 w-full rounded-xl border border-[#112217]/15 bg-[#f7f9f6] px-4 text-sm text-[#112217] focus:border-[#193624] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#112217]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#112217]/15 bg-[#f7f9f6] px-4 text-sm text-[#112217] focus:border-[#193624] focus:outline-none"
                  >
                    <option value="Order Support">Order Support</option>
                    <option value="E-Book Access">E-Book Access</option>
                    <option value="Bulk & Studio Orders">
                      Bulk &amp; Studio Orders
                    </option>
                    <option value="Editorial & Press">
                      Editorial &amp; Press
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#112217]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="mt-2 w-full rounded-xl border border-[#112217]/15 bg-[#f7f9f6] p-4 text-sm text-[#112217] focus:border-[#193624] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-700">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-press inline-flex h-12 items-center justify-center rounded-full bg-[#193624] px-8 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#224730]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Reader Support Info */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#112217]/10 bg-[#193624] p-8 text-[#f4f1ea] shadow-[0_6px_24px_rgba(12,23,16,0.06)]">
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#34d399]">
                Direct Support
              </span>
              <h2 className="mt-4 font-editorial text-3xl font-semibold text-white">
                Reader Support Desk
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#cbd8cf]">
                Reach out directly for digital download help, print dispatch
                updates, or studio bulk orders.
              </p>

              <dl className="mt-7 space-y-5 border-t border-white/15 pt-6 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#34d399]">
                    Email
                  </dt>
                  <dd className="mt-1 text-white">
                    hello@swathibooks.example
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#34d399]">
                    Studio District
                  </dt>
                  <dd className="mt-1 text-[#cbd8cf]">
                    100 Feet Road, Indiranagar, Bengaluru
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#34d399]">
                    Support Hours
                  </dt>
                  <dd className="mt-1 text-[#cbd8cf]">
                    Monday – Friday, 9:30 AM – 6:00 PM IST
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Shared FAQ Section (Same as Home Page) */}
      <FaqSection id="faq" />
    </div>
  );
}
