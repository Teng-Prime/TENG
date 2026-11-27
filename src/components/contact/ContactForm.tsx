"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Loader2,
  AlertCircle,
  RotateCcw,
  Mail,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface SanitizedPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactApiResponse {
  ok: boolean;
  configured: boolean;
  message?: string;
  errors?: FormErrors;
}

interface SelectServiceDetail {
  title?: string;
  subject?: string;
}

const CONTACT_EMAIL = "ngylyteng@gmail.com";

/** Sanitize user text by removing angle brackets and ASCII control characters. */
function sanitizeInput(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [fallbackPayload, setFallbackPayload] = useState<SanitizedPayload | null>(null);
  const [copied, setCopied] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { playHover, playClick, playWhoosh } = useSound();
  const { reducedMotion } = usePerformanceTier();

  // Listen for service selection events from the Services section
  useEffect(() => {
    const handleSelectService = (event: Event) => {
      const customEvent = event as CustomEvent<SelectServiceDetail>;
      const nextSubject =
        customEvent.detail?.subject ||
        (customEvent.detail?.title ? `Inquiry: ${customEvent.detail.title}` : "");

      if (nextSubject) {
        setSubject(nextSubject);
        setErrors((prev) => ({ ...prev, subject: undefined }));
        setIsSuccess(false);
        setIsFallback(false);
        setIsError(false);
        setErrorMessage("");
      }
    };

    window.addEventListener("teng:select-service", handleSelectService);
    return () => window.removeEventListener("teng:select-service", handleSelectService);
  }, []);

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const cleanName = sanitizeInput(name);
    const cleanEmail = sanitizeInput(email);
    const cleanSubject = sanitizeInput(subject);
    const cleanMessage = sanitizeInput(message);

    if (!cleanName) {
      nextErrors.name = "Please enter your name.";
    } else if (cleanName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (cleanName.length > 100) {
      nextErrors.name = "Name must be 100 characters or fewer.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!cleanEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!emailRegex.test(cleanEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!cleanSubject) {
      nextErrors.subject = "Please enter a subject.";
    } else if (cleanSubject.length < 3) {
      nextErrors.subject = "Subject must be at least 3 characters.";
    } else if (cleanSubject.length > 150) {
      nextErrors.subject = "Subject must be 150 characters or fewer.";
    }

    if (!cleanMessage) {
      nextErrors.message = "Please enter your message.";
    } else if (cleanMessage.length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    } else if (cleanMessage.length > 5000) {
      nextErrors.message = "Message must be 5,000 characters or fewer.";
    }

    return nextErrors;
  };

  const handleFieldChange =
    (setter: (val: string) => void, field: keyof FormErrors) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setter(e.target.value);
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
      if (isError) {
        setIsError(false);
        setErrorMessage("");
      }
    };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsError(false);
    setErrorMessage("");

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      playClick();
      setErrors(validationErrors);
      return;
    }

    const sanitizedPayload: SanitizedPayload = {
      name: sanitizeInput(name),
      email: sanitizeInput(email),
      subject: sanitizeInput(subject),
      message: sanitizeInput(message),
    };

    playClick();
    playWhoosh();
    setErrors({});
    setIsLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sanitizedPayload),
      });

      let data: ContactApiResponse | null = null;
      try {
        data = (await response.json()) as ContactApiResponse;
      } catch {
        data = null;
      }

      if (!response.ok) {
        if (data?.errors) {
          setErrors(data.errors);
        }
        setIsError(true);
        setErrorMessage(
          data?.message ||
            "Unable to submit your message right now. Please review your details and try again."
        );
        return;
      }

      if (data && data.configured === false) {
        setFallbackPayload(sanitizedPayload);
        setCopied(false);
        setIsFallback(true);
        return;
      }

      if (data && data.configured === true && data.ok === true) {
        setIsSuccess(true);
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        return;
      }

      setIsError(true);
      setErrorMessage(
        data?.message || "Unexpected response from the contact service. Please try again."
      );
    } catch {
      setIsError(true);
      setErrorMessage(
        "Network error while contacting the server. Please check your connection or email ngylyteng@gmail.com directly."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    playClick();
    setIsSuccess(false);
    setIsFallback(false);
    setIsError(false);
    setErrorMessage("");
    setErrors({});
    setCopied(false);
  };

  const buildMailtoHref = (payload: SanitizedPayload): string => {
    const mailSubject = encodeURIComponent(payload.subject);
    const mailBody = encodeURIComponent(
      `Hi TENG,\n\n${payload.message}\n\n---\nFrom: ${payload.name}\nReply-To: ${payload.email}`
    );
    return `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleCopyFallback = async () => {
    if (!fallbackPayload) return;
    playClick();
    const formatted = `To: ${CONTACT_EMAIL}\nSubject: ${fallbackPayload.subject}\nFrom: ${fallbackPayload.name} <${fallbackPayload.email}>\n\n${fallbackPayload.message}`;

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setIsError(true);
      setErrorMessage(
        "Clipboard access was blocked by your browser. Please use the Email App button."
      );
    }
  };

  const isFieldFloating = (field: string, value: string) =>
    focusedField === field || value.length > 0;

  const statusLabel = isLoading
    ? "TRANSMITTING PACKET..."
    : isSuccess
      ? "DELIVERY CONFIRMED"
      : isFallback
        ? "DIRECT MAIL READY"
        : focusedField
          ? `INPUT // ${focusedField.toUpperCase()}`
          : "TX CHANNEL // READY";

  return (
    <div className="relative rounded-2xl p-6 sm:p-8 lg:p-10 bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-card overflow-hidden">
      {/* Subtle holographic frame accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-brand-cyan/50 rounded-tl-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-brand-cyan/50 rounded-tr-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-brand-blue/50 rounded-bl-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-brand-blue/50 rounded-br-sm"
      />

      {/* Subtle corner glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full blur-[90px]"
        style={{ background: "rgba(22, 119, 255, 0.14)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-56 h-56 rounded-full blur-[90px]"
        style={{ background: "rgba(0, 217, 255, 0.08)" }}
      />

      {/* Holographic Transmission Telemetry Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-5 mb-6 border-b border-white/[0.08]">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] uppercase text-brand-cyan">
          <span
            className={`w-2 h-2 rounded-full ${
              isLoading
                ? "bg-brand-cyan animate-ping"
                : isError
                  ? "bg-red-400"
                  : "bg-brand-cyan animate-pulse"
            }`}
          />
          <span>{statusLabel}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.18em] uppercase text-white/40">
          <Sparkles className="w-3 h-3 text-brand-blue" aria-hidden="true" />
          UPLINK 01
        </span>
      </div>

      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div
            key="success-state"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="relative z-10 py-12 flex flex-col items-center text-center"
          >
            {/* Animated checkmark circle */}
            <motion.div
              initial={reducedMotion ? { scale: 1 } : { scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
              className="w-20 h-20 rounded-full flex items-center justify-center mb-6 border border-brand-cyan/40 bg-brand-blue/15 shadow-glow-cyan"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10 text-brand-cyan"
                aria-hidden="true"
              >
                <motion.path
                  d="M20 6 9 17l-5-5"
                  strokeDasharray={24}
                  initial={
                    reducedMotion
                      ? { strokeDashoffset: 0, opacity: 1 }
                      : { strokeDashoffset: 24, opacity: 0 }
                  }
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 0.45, delay: 0.25, ease: "easeOut" }}
                />
              </svg>
            </motion.div>

            <motion.h3
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-2xl sm:text-3xl font-bold text-brand-white tracking-tight mb-2"
            >
              Message Sent!
            </motion.h3>

            <motion.p
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="text-sm text-white/60 max-w-md mb-8 leading-relaxed"
            >
              Thank you for reaching out. Your inquiry was delivered directly to TENG and
              I&apos;ll get back to you shortly.
            </motion.p>

            <motion.button
              type="button"
              data-cursor="button"
              onClick={handleReset}
              onMouseEnter={playHover}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              aria-label="Send another message"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-brand-white bg-white/5 border border-white/15 hover:border-brand-cyan/60 hover:bg-white/10 transition-all duration-300"
            >
              <RotateCcw className="w-4 h-4 text-brand-cyan" aria-hidden="true" />
              <span>Send Another Message</span>
            </motion.button>
          </motion.div>
        ) : isFallback && fallbackPayload ? (
          <motion.div
            key="fallback-state"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="relative z-10 py-4 space-y-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-brand-cyan/40 bg-brand-blue/15">
                <Mail className="w-6 h-6 text-brand-cyan" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-brand-cyan mb-1">
                  Direct Email Fallback
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-brand-white tracking-tight">
                  Email transport is not configured on this server
                </h3>
                <p className="text-sm text-white/60 mt-1.5 leading-relaxed">
                  Your message was validated, but automated server delivery isn&apos;t enabled yet.
                  Send it directly with your email client or copy the formatted message below.
                </p>
              </div>
            </div>

            {/* Preview of prepared message */}
            <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10 text-xs text-white/65 space-y-1.5">
              <p>
                <span className="text-white/40 uppercase tracking-wider">To:</span>{" "}
                <span className="text-brand-cyan">{CONTACT_EMAIL}</span>
              </p>
              <p>
                <span className="text-white/40 uppercase tracking-wider">Subject:</span>{" "}
                <span className="text-brand-white">{fallbackPayload.subject}</span>
              </p>
              <p className="pt-1 text-white/50 line-clamp-3 whitespace-pre-wrap">
                {fallbackPayload.message}
              </p>
            </div>

            {isError && errorMessage && (
              <p role="alert" className="text-xs text-red-400">
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={buildMailtoHref(fallbackPayload)}
                data-cursor="button"
                onMouseEnter={playHover}
                onClick={playClick}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold tracking-wide text-brand-white shadow-glow-blue hover:shadow-[0_0_28px_rgba(0,217,255,0.4)] transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, #1677FF 0%, #00D9FF 100%)",
                }}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Open in Email App</span>
              </a>

              <button
                type="button"
                data-cursor="button"
                onClick={handleCopyFallback}
                onMouseEnter={playHover}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold text-brand-white bg-white/5 border border-white/15 hover:border-brand-cyan/60 hover:bg-white/10 transition-all duration-300"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-brand-cyan" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-brand-cyan" aria-hidden="true" />
                    <span>Copy Message</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              data-cursor="button"
              onMouseEnter={playHover}
              onClick={() => {
                playClick();
                setIsFallback(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/50 hover:text-brand-cyan transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit message</span>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="contact-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            noValidate
            aria-label="Contact TENG form"
            className="relative z-10 space-y-5"
          >
            {/* Error Banner */}
            <AnimatePresence>
              {isError && (
                <motion.div
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  role="alert"
                  className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-semibold text-red-200">Submission failed</p>
                    <p className="text-red-300/80 text-xs mt-0.5">{errorMessage}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Name & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Name */}
              <div>
                <div className="relative rounded-xl">
                  {/* Focus halo aura */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-[1px] rounded-xl transition-opacity duration-300 ${
                      focusedField === "name" ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(22,119,255,0.45), rgba(0,217,255,0.45))",
                      filter: "blur(6px)",
                    }}
                  />
                  <div className="relative">
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={handleFieldChange(setName, "name")}
                      onFocus={() => {
                        setFocusedField("name");
                        playHover();
                      }}
                      onBlur={() => setFocusedField(null)}
                      aria-label="Your Name"
                      aria-required="true"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                      className={`relative z-10 w-full pt-6 pb-2.5 px-4 rounded-xl bg-[#0A101D]/80 border text-sm text-brand-white outline-none transition-all duration-300 backdrop-blur-md ${
                        errors.name
                          ? "border-red-500/60 focus:border-red-400"
                          : "border-white/10 focus:border-brand-cyan/70 focus:bg-[#0D1526]/90 focus:shadow-[0_0_24px_rgba(0,217,255,0.16)]"
                      }`}
                    />
                    <label
                      htmlFor="contact-name"
                      className={`pointer-events-none absolute z-20 left-4 origin-left transition-all duration-200 ease-out ${
                        isFieldFloating("name", name)
                          ? `top-1.5 text-[11px] font-semibold tracking-wider uppercase ${
                              errors.name ? "text-red-400" : "text-brand-cyan"
                            }`
                          : "top-4 text-sm text-white/45"
                      }`}
                    >
                      Name *
                    </label>
                    {/* Focus scan bar */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute z-20 bottom-0 left-3 right-3 h-[2px] rounded-full origin-center transition-transform duration-300 ${
                        focusedField === "name" ? "scale-x-100" : "scale-x-0"
                      }`}
                      style={{
                        background: "linear-gradient(90deg, transparent, #00D9FF, transparent)",
                      }}
                    />
                  </div>
                </div>
                {errors.name && (
                  <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-red-400 pl-1">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <div className="relative rounded-xl">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-[1px] rounded-xl transition-opacity duration-300 ${
                      focusedField === "email" ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(22,119,255,0.45), rgba(0,217,255,0.45))",
                      filter: "blur(6px)",
                    }}
                  />
                  <div className="relative">
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={handleFieldChange(setEmail, "email")}
                      onFocus={() => {
                        setFocusedField("email");
                        playHover();
                      }}
                      onBlur={() => setFocusedField(null)}
                      aria-label="Your Email Address"
                      aria-required="true"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                      className={`relative z-10 w-full pt-6 pb-2.5 px-4 rounded-xl bg-[#0A101D]/80 border text-sm text-brand-white outline-none transition-all duration-300 backdrop-blur-md ${
                        errors.email
                          ? "border-red-500/60 focus:border-red-400"
                          : "border-white/10 focus:border-brand-cyan/70 focus:bg-[#0D1526]/90 focus:shadow-[0_0_24px_rgba(0,217,255,0.16)]"
                      }`}
                    />
                    <label
                      htmlFor="contact-email"
                      className={`pointer-events-none absolute z-20 left-4 origin-left transition-all duration-200 ease-out ${
                        isFieldFloating("email", email)
                          ? `top-1.5 text-[11px] font-semibold tracking-wider uppercase ${
                              errors.email ? "text-red-400" : "text-brand-cyan"
                            }`
                          : "top-4 text-sm text-white/45"
                      }`}
                    >
                      Email *
                    </label>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute z-20 bottom-0 left-3 right-3 h-[2px] rounded-full origin-center transition-transform duration-300 ${
                        focusedField === "email" ? "scale-x-100" : "scale-x-0"
                      }`}
                      style={{
                        background: "linear-gradient(90deg, transparent, #00D9FF, transparent)",
                      }}
                    />
                  </div>
                </div>
                {errors.email && (
                  <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-red-400 pl-1">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Subject */}
            <div>
              <div className="relative rounded-xl">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-[1px] rounded-xl transition-opacity duration-300 ${
                    focusedField === "subject" ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(22,119,255,0.45), rgba(0,217,255,0.45))",
                    filter: "blur(6px)",
                  }}
                />
                <div className="relative">
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={subject}
                    onChange={handleFieldChange(setSubject, "subject")}
                    onFocus={() => {
                      setFocusedField("subject");
                      playHover();
                    }}
                    onBlur={() => setFocusedField(null)}
                    aria-label="Message Subject"
                    aria-required="true"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                    className={`relative z-10 w-full pt-6 pb-2.5 px-4 rounded-xl bg-[#0A101D]/80 border text-sm text-brand-white outline-none transition-all duration-300 backdrop-blur-md ${
                      errors.subject
                        ? "border-red-500/60 focus:border-red-400"
                        : "border-white/10 focus:border-brand-cyan/70 focus:bg-[#0D1526]/90 focus:shadow-[0_0_24px_rgba(0,217,255,0.16)]"
                    }`}
                  />
                  <label
                    htmlFor="contact-subject"
                    className={`pointer-events-none absolute z-20 left-4 origin-left transition-all duration-200 ease-out ${
                      isFieldFloating("subject", subject)
                        ? `top-1.5 text-[11px] font-semibold tracking-wider uppercase ${
                            errors.subject ? "text-red-400" : "text-brand-cyan"
                          }`
                        : "top-4 text-sm text-white/45"
                    }`}
                  >
                    Subject *
                  </label>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-20 bottom-0 left-3 right-3 h-[2px] rounded-full origin-center transition-transform duration-300 ${
                      focusedField === "subject" ? "scale-x-100" : "scale-x-0"
                    }`}
                    style={{
                      background: "linear-gradient(90deg, transparent, #00D9FF, transparent)",
                    }}
                  />
                </div>
              </div>
              {errors.subject && (
                <p id="contact-subject-error" role="alert" className="mt-1.5 text-xs text-red-400 pl-1">
                  {errors.subject}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <div className="relative rounded-xl">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-[1px] rounded-xl transition-opacity duration-300 ${
                    focusedField === "message" ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(22,119,255,0.45), rgba(0,217,255,0.45))",
                    filter: "blur(6px)",
                  }}
                />
                <div className="relative">
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={message}
                    onChange={handleFieldChange(setMessage, "message")}
                    onFocus={() => {
                      setFocusedField("message");
                      playHover();
                    }}
                    onBlur={() => setFocusedField(null)}
                    aria-label="Your Message"
                    aria-required="true"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "contact-message-error" : undefined}
                    className={`relative z-10 w-full pt-7 pb-3 px-4 rounded-xl bg-[#0A101D]/80 border text-sm text-brand-white outline-none transition-all duration-300 backdrop-blur-md resize-y min-h-[140px] ${
                      errors.message
                        ? "border-red-500/60 focus:border-red-400"
                        : "border-white/10 focus:border-brand-cyan/70 focus:bg-[#0D1526]/90 focus:shadow-[0_0_24px_rgba(0,217,255,0.16)]"
                    }`}
                  />
                  <label
                    htmlFor="contact-message"
                    className={`pointer-events-none absolute z-20 left-4 origin-left transition-all duration-200 ease-out ${
                      isFieldFloating("message", message)
                        ? `top-2 text-[11px] font-semibold tracking-wider uppercase ${
                            errors.message ? "text-red-400" : "text-brand-cyan"
                          }`
                        : "top-4 text-sm text-white/45"
                    }`}
                  >
                    Message *
                  </label>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-20 bottom-0 left-3 right-3 h-[2px] rounded-full origin-center transition-transform duration-300 ${
                      focusedField === "message" ? "scale-x-100" : "scale-x-0"
                    }`}
                    style={{
                      background: "linear-gradient(90deg, transparent, #00D9FF, transparent)",
                    }}
                  />
                </div>
              </div>
              {errors.message && (
                <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-red-400 pl-1">
                  {errors.message}
                </p>
              )}
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <motion.button
                type="submit"
                data-cursor="button"
                disabled={isLoading}
                onMouseEnter={playHover}
                whileHover={isLoading || reducedMotion ? undefined : { scale: 1.01 }}
                whileTap={isLoading || reducedMotion ? undefined : { scale: 0.99 }}
                aria-label={isLoading ? "Sending message" : "Send message"}
                className="group relative w-full py-4 px-6 rounded-xl font-semibold text-sm tracking-wider uppercase text-brand-white overflow-hidden transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed shadow-glow-blue hover:shadow-[0_0_32px_rgba(0,217,255,0.5)]"
                style={{
                  background: "linear-gradient(135deg, #1677FF 0%, #00D9FF 100%)",
                }}
              >
                {/* Hover sheen sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                <span className="relative z-10 flex items-center justify-center gap-2.5">
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </span>
              </motion.button>
            </div>

            {/* Honest API transport note */}
            <p className="flex items-center justify-center gap-2 pt-1 text-xs text-white/40 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-cyan/70 shrink-0" aria-hidden="true" />
              <span>Validated server-side via /api/contact with direct email fallback</span>
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
