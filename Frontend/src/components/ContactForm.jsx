import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Field from "./auth/Field.jsx";
import { useUI } from "../context/UIContext.jsx";
import { apiRequest } from "../Actions/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export const CONTACT_EMAIL = "info@kananbiotech.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = [
  "General question",
  "Fish-health guidance",
  "Aquafarming partnership",
  "Research collaboration",
  "Product or medicine enquiry",
  "Website feedback",
  "Account help",
];

export default function ContactForm() {
  const { openChat, showToast } = useUI();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", topic: TOPICS[0], message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email so we can reply.";
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (form.phone.trim() && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      next.phone = "Enter a valid phone number, including your country code if possible.";
    }
    if (form.message.trim().length < 10) next.message = "Tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    setSubmitError("");
    try {
      await apiRequest("/api/contact/", {
        method: "POST",
        body: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          topic: form.topic,
          message: form.message.trim(),
        },
      });
      setSent(true);
      showToast(
        `We sent a confirmation to ${form.email.trim()}. Please check your inbox and spam/junk folder.`,
        { title: form.topic === "Website feedback" ? "Feedback sent" : "Mail sent" },
      );
    } catch (error) {
      setSubmitError(error.message || "We could not send your message. Please try again later.");
    } finally {
      setSending(false);
    }
  };

  const sendAnotherRequest = () => {
    setForm({ name: "", email: "", phone: "", topic: TOPICS[0], message: "" });
    setErrors({});
    setSubmitError("");
    setSent(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">Get in touch</p>
        <h2 className="mt-5 text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
          Questions, ideas or <span className="text-emerald">feedback?</span>
        </h2>
        <p className="mt-6 max-w-md leading-relaxed text-pretty text-ink/60">
          Yes, fish doctors and fish-health experts are available at KBTech to guide farmers on fish-health concerns
          and aquafarm management. They can help you understand the issue and consider informed next steps for healthier
          stock and sustainable farm productivity. Results depend on farm conditions, so no profit or outcome is guaranteed.
        </p>
        <p className="mt-4 max-w-md leading-relaxed text-pretty text-ink/60">
          To contact Arindam Mondal, use this form, enter a correct email address and mention his name in your message.
          For partnership enquiries, include your phone number and our team will call you within 24 hours. Choose
          <strong className="font-semibold text-ink"> Website feedback</strong> in the form to send comments about the site.
        </p>

        <div className="mt-10 space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 pr-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-mint">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink/50">Email us</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="block truncate font-semibold text-ink hover:text-emerald">
                {CONTACT_EMAIL}
              </a>
            </div>
            <button
              type="button"
              onClick={copy}
              aria-label="Copy email address"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-ink/10 text-ink/60 transition-colors hover:bg-ink hover:text-cream"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => openChat()}
            className="group flex w-full items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 text-left transition-colors hover:border-emerald"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint text-ink">
              <MessageCircle className="size-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-xs text-ink/50">Need a quick answer?</span>
              <span className="block font-semibold text-ink">Chat with the assistant</span>
            </span>
            <ArrowUpRight className="size-4 text-ink/40 transition-transform group-hover:rotate-45" aria-hidden="true" />
          </button>
          <p aria-live="polite" className="h-4 font-mono text-[11px] text-emerald">
            {copied ? "Email copied to clipboard" : ""}
          </p>
        </div>
      </div>

      {sent ? (
        <section
          aria-live="polite"
          className="flex flex-col items-start justify-center rounded-[28px] border border-emerald/20 bg-white p-8 sm:p-12 lg:col-span-7"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-mint text-ink">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-6 text-2xl font-bold tracking-[-0.03em] text-ink">Request received.</h3>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/65">
            Our partners will get in touch soon using the email address{form.phone ? " and phone number" : ""} you provided.
          </p>
          <div className="mt-5 space-y-1 text-sm text-ink/55">
            <p>Email: {form.email}</p>
            {form.phone && <p>Phone: {form.phone}</p>}
          </div>
          <button
            type="button"
            onClick={sendAnotherRequest}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-cream transition-colors hover:bg-emerald"
          >
            Send another request
            <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
          </button>
        </section>
      ) : (
      <form onSubmit={onSubmit} noValidate className="rounded-[28px] border border-ink/10 bg-white p-6 sm:p-9 lg:col-span-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" autoComplete="name" placeholder="Aarav Sen" value={form.name} onChange={set("name")} error={errors.name} />
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
          />
          <Field
            label="Phone number (optional)"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+91 98765 43210"
            hint="Add your number if you would like a call back."
            value={form.phone}
            onChange={set("phone")}
            error={errors.phone}
            className="sm:col-span-2"
          />
        </div>

        <fieldset className="mt-6">
          <legend className="mb-2 text-xs font-semibold text-ink/70">Topic</legend>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <label
                key={t}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-[13px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald ${
                  form.topic === t ? "border-ink bg-ink text-cream" : "border-ink/15 text-ink/70 hover:border-ink/40"
                }`}
              >
                <input type="radio" name="topic" value={t} checked={form.topic === t} onChange={set("topic")} className="sr-only" />
                {t}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6">
          <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-ink/70">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={6}
            value={form.message}
            onChange={set("message")}
            maxLength={3000}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            placeholder="Tell us about your question, partnership enquiry or website feedback."
            className={`w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm text-ink outline-none placeholder:text-ink/35 focus:ring-4 focus-visible:outline-none ${
              errors.message ? "border-red-400 focus:ring-red-100" : "border-ink/12 focus:border-emerald focus:ring-emerald/10"
            }`}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1.5 text-xs text-red-600">
              {errors.message}
            </p>
          )}
        </div>

        <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink/45" aria-live="polite">
            Your message will be emailed to the KBTech team.
          </p>
          <button
            type="submit"
            disabled={sending}
            className="group inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-cream transition-colors hover:bg-emerald disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send message"}
            <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
          </button>
        </div>
        {submitError && <p role="alert" className="mt-4 text-sm text-red-600">{submitError}</p>}
      </form>
      )}
    </div>
  );
}
