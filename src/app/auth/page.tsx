"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";
import { CampusCombobox } from "@/components/ui/CampusCombobox";
import { EdgeLight } from "@/components/motion/EdgeLight";
import { GlassThumb } from "@/components/motion/GlassThumb";
import { gridCell } from "@/components/motion/SlidingThumb";
import { Unfold } from "@/components/motion/Unfold";
import { HeroForestWindCanvas } from "@/components/landing/HeroForestWindCanvas";
import type { BilingualText, RepoErrorCode } from "@/types/legit";

type AuthMode = "login" | "register";

const INTRO: Record<AuthMode, { title: BilingualText; body: BilingualText }> = {
  login: {
    title: { id: "Belajar bareng Tunas yuk!", en: "Let's learn with Tunas!" },
    body: {
      id: "Simpan refleksi pohon hukummu dan temukan peluang terkurasi bersama Tunas. Gratis.",
      en: "Save your legal career reflection and curated opportunities with Tunas. Free.",
    },
  },
  register: {
    title: { id: "Mulai Pohon Kariermu", en: "Plant your Career Tree" },
    body: {
      id: "Buat akun gratis untuk menyimpan 16 Pohon Karier dan daftar lomba hukummu.",
      en: "Create a free account to save your 16 Career Trees and legal opportunities.",
    },
  },
};

const SHAKE = [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` }));

const SEMESTER_OPTIONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "Fresh Graduate / S.H.",
  "Career Shifter",
];

function getErrorCopy(code: RepoErrorCode, locale: "id" | "en", fallback?: string) {
  if (locale === "en") {
    switch (code) {
      case "missing_fields":
        return "Please complete all required fields.";
      case "weak_password":
        return "Password must be at least 6 characters long.";
      case "email_taken":
        return "This email is already registered. Try signing in instead.";
      case "invalid_credentials":
        return "Incorrect email or password. Please check and try again.";
      case "network_error":
        return fallback || "Network error. Please try again in a moment.";
      default:
        return fallback || "Unable to complete authentication.";
    }
  }
  switch (code) {
    case "missing_fields":
      return "Mohon lengkapi semua kolom yang wajib diisi.";
    case "weak_password":
      return "Kata sandi minimal 6 karakter.";
    case "email_taken":
      return "Email ini sudah terdaftar. Silakan masuk dengan akunmu.";
    case "invalid_credentials":
      return "Email atau kata sandi belum cocok. Coba periksa kembali.";
    case "network_error":
      return fallback || "Gangguan koneksi. Silakan coba beberapa saat lagi.";
    default:
      return fallback || "Gagal memproses autentikasi.";
  }
}

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    locale,
    setLocale,
    currentUser,
    isCloudMode,
    loginStudent,
    registerStudent,
    loginWithGoogle,
  } = useApp();

  const isId = locale === "id";
  const nextPath = searchParams.get("next") || "/dashboard";
  const initialMode: AuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const prefillEmail = searchParams.get("email") || "";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(prefillEmail);
  const [university, setUniversity] = useState("");
  const [semester, setSemester] = useState("5");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [soonNotice, setSoonNotice] = useState<string | null>(null);
  const [successName, setSuccessName] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const locked = Boolean(busy || successName);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cardRef.current?.animate(SHAKE, { duration: 280, easing: "ease-out" });
  };

  const handleSuccessRedirect = (displayName: string) => {
    setSuccessName(displayName);
    const target = nextPath.startsWith("/") ? nextPath : "/dashboard";
    window.setTimeout(() => {
      router.push(target);
    }, 600);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    setErrorMsg(null);
    setSoonNotice(null);

    if (!email.trim() || !password.trim()) {
      triggerError(getErrorCopy("missing_fields", locale));
      return;
    }

    if (mode === "register" && (!name.trim() || !university.trim())) {
      triggerError(getErrorCopy("missing_fields", locale));
      return;
    }

    if (mode === "register" && password.length < 6) {
      triggerError(getErrorCopy("weak_password", locale));
      return;
    }

    setBusy("email");
    try {
      if (mode === "login") {
        const res = await loginStudent(email.trim(), password);
        if (!res.ok) {
          triggerError(getErrorCopy(res.code, locale, res.message));
          // Ready to type the right one
          if (res.code === "invalid_credentials") passwordRef.current?.select();
          return;
        }
        handleSuccessRedirect(res.data.name);
      } else {
        const res = await registerStudent({
          name: name.trim(),
          email: email.trim(),
          university: university.trim(),
          semester,
          password,
        });
        if (!res.ok) {
          triggerError(getErrorCopy(res.code, locale, res.message));
          return;
        }
        handleSuccessRedirect(res.data.name);
      }
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSoonNotice(null);
    setBusy("google");
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        triggerError(getErrorCopy(res.code, locale, res.message));
        return;
      }
      if (res.data) {
        handleSuccessRedirect(res.data.name);
      }
    } finally {
      setBusy(null);
    }
  };

  const handleSoonProvider = (provider: "Campus SSO" | "Apple") => {
    setSoonNotice(
      isId
        ? `${provider} segera hadir. Gunakan Email atau Google untuk mulai gratis sekarang.`
        : `${provider} is coming soon. Please use Email or Google to start free today.`
    );
  };

  return (
    <>
      {/* Viewport-Locked Forest Background — identical zoom scale across Masuk & Daftar Gratis tabs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-light-background">
        <img
          src="/images/hero_forest.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-bottom"
        />
        <HeroForestWindCanvas imageSrc="/images/hero_forest.jpg" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-[4] h-36 bg-gradient-to-b from-light-background via-light-background/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-[4] h-24 bg-gradient-to-t from-light-background via-light-background/55 to-transparent"
        />
      </div>

      <div className="legit-route-enter relative z-10 min-h-screen overflow-x-clip">

      {/* Top Navigation Strip */}
      <header className="relative z-20 mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-medium text-light-on-surface shadow-sm backdrop-blur-sm transition-[scale,background-color] duration-120 hover:bg-white active:scale-[0.98]"
        >
          <img
            src="/images/legit-emblem.png"
            alt="Legit"
            className="h-6 w-6 rounded-full object-contain"
          />
          <span className="font-display text-lg font-semibold text-light-primary">
            Legit
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <Link
              href="/dashboard"
              className="rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-medium text-light-primary shadow-sm transition-[background-color] duration-120 hover:bg-white"
            >
              {isId ? "Ke Dashboard" : "Dashboard"}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setLocale(isId ? "en" : "id")}
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-white/90 px-3 py-1.5 font-mono text-xs font-medium text-light-on-surface shadow-sm transition-[background-color] duration-120 hover:bg-white"
          >
            <Icon name="translate" size={14} />
            {locale.toUpperCase()}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col items-center px-4 pb-12 pt-4 sm:px-6 sm:pt-[max(1rem,calc(50svh-24.5rem))]">
        {/* Placed by its top edge, not centered: the tabs stay still while the card grows below them */}
        <div
          ref={cardRef}
          className="w-full max-w-[420px] rounded-3xl border border-light-outline-variant bg-gradient-to-b from-tunas-cream via-light-surface to-light-surface p-7 shadow-xl"
        >
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/tunas-hero.png"
              alt="Maskot Tunas melambaikan tangan"
              className="h-20 w-20 object-contain drop-shadow-xs"
            />
            {/* Both intros share one cell, so switching never changes the height above the tabs */}
            <div className="mt-3 grid">
              {(["login", "register"] as const).map((m) => {
                const Title = mode === m ? "h1" : "p";
                return (
                  <div
                    key={m}
                    aria-hidden={mode !== m}
                    className={`flex flex-col items-center justify-center [grid-area:1/1] transition-[opacity,visibility] duration-200 ${
                      mode === m ? "" : "invisible opacity-0"
                    }`}
                  >
                    <Title className="font-display text-2xl font-semibold leading-tight text-light-on-surface sm:text-[32px]">
                      {INTRO[m].title[locale]}
                    </Title>
                    <p className="mt-1.5 max-w-xs text-sm text-light-on-surface-variant text-balance">
                      {INTRO[m].body[locale]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Auth mode"
            className="mt-6 grid grid-cols-2 rounded-full border border-light-outline-variant bg-light-surface-container"
          >
            <GlassThumb at={mode === "login" ? 0 : 1} warm={mode === "register"} />
            {(["login", "register"] as const).map((tab, i) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={locked}
                  style={gridCell(i)}
                  onClick={() => {
                    setMode(tab);
                    setErrorMsg(null);
                    setSoonNotice(null);
                  }}
                  className={`relative cursor-pointer rounded-full py-2.5 text-sm font-medium transition-colors duration-280 ${
                    active
                      ? tab === "register"
                        ? "text-light-on-tertiary-container"
                        : "text-white"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {tab === "login"
                    ? isId
                      ? "Masuk"
                      : "Sign In"
                    : isId
                      ? "Daftar Gratis"
                      : "Register Free"}
                </button>
              );
            })}
          </div>

          {/* Social Providers */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              disabled={locked}
              onClick={handleGoogle}
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-light-outline-variant bg-white px-4 py-2.5 text-sm font-medium text-light-on-surface transition-[scale,background-color] duration-120 hover:bg-light-surface-container-low active:scale-[0.985] disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.3a7.18 7.18 0 0 1 0-4.6V6.6H1.29a12 12 0 0 0 0 10.8l3.99-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l3.99 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                />
              </svg>
              {isId ? "Lanjutkan dengan Google" : "Continue with Google"}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSoonProvider("Campus SSO")}
                className="flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant/80 bg-light-surface-container-low px-3 py-2 text-xs font-medium text-light-on-surface-variant transition-[scale,background-color] duration-120 hover:bg-light-surface-container active:scale-[0.97]"
              >
                <Icon name="school" size={15} />
                {isId ? "Akun Kampus" : "Campus SSO"}
              </button>
              <button
                type="button"
                onClick={() => handleSoonProvider("Apple")}
                className="flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant/80 bg-light-surface-container-low px-3 py-2 text-xs font-medium text-light-on-surface-variant transition-[scale,background-color] duration-120 hover:bg-light-surface-container active:scale-[0.97]"
              >
                <Icon name="lock" size={14} />
                Apple ID
              </button>
            </div>

            <Unfold show={Boolean(soonNotice)}>
              <p
                role="status"
                className="rounded-[12px] border border-light-tertiary/20 bg-light-tertiary-container/60 px-3 py-2 text-xs text-light-on-tertiary-container"
              >
                {soonNotice}
              </p>
            </Unfold>
          </div>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-light-outline-variant" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-light-outline">
              {isId ? "atau dengan email" : "or with email"}
            </span>
            <div className="h-px flex-1 bg-light-outline-variant" />
          </div>

          {/* Email + Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <Unfold show={mode === "register"}>
              <div className="space-y-3.5 pb-3.5">
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-xs font-medium text-light-on-surface-variant"
                  >
                    {isId ? "Nama Lengkap" : "Full Name"}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isId ? "cth. Alya Putri" : "e.g. Alya Putri"}
                    className="w-full rounded-[14px] border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="auth-university"
                      className="mb-1 block text-xs font-medium text-light-on-surface-variant"
                    >
                      {isId ? "Nama Kampus" : "Campus / University"}
                    </label>
                    <CampusCombobox
                      id="auth-university"
                      value={university}
                      onChange={setUniversity}
                      locale={locale}
                      required
                      placeholder={
                        isId
                          ? "Cari kampus (UI, UGM...)"
                          : "Search campus (UI, UGM...)"
                      }
                      inputClassName="rounded-[14px] border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-semester"
                      className="mb-1 block text-xs font-medium text-light-on-surface-variant"
                    >
                      {isId ? "Semester" : "Semester"}
                    </label>
                    <select
                      id="auth-semester"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full rounded-[14px] border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                    >
                      {SEMESTER_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.length <= 2 ? `Sem ${opt}` : opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </Unfold>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-medium text-light-on-surface-variant"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@kampus.ac.id"
                className="w-full rounded-[14px] border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1 block text-xs font-medium text-light-on-surface-variant"
              >
                {isId ? "Kata Sandi" : "Password"}
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isId ? "Minimal 6 karakter" : "At least 6 characters"}
                  className="w-full rounded-[14px] border border-light-outline-variant bg-light-surface-container-low py-2.5 pl-3.5 pr-11 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-white focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? isId
                        ? "Sembunyikan kata sandi"
                        : "Hide password"
                      : isId
                        ? "Tampilkan kata sandi"
                        : "Show password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-light-outline transition-[color] duration-120 hover:text-light-on-surface"
                >
                  <Icon
                    name={showPassword ? "visibility_off" : "visibility"}
                    size={18}
                  />
                </button>
              </div>
            </div>

            <Unfold show={Boolean(errorMsg)}>
              <div className="pb-3.5">
                <div
                  role="alert"
                  className="rounded-[14px] border border-light-error/30 bg-light-error-container px-3.5 py-2.5 text-xs font-medium text-light-on-error-container"
                >
                  {errorMsg}
                </div>
              </div>
            </Unfold>

            <button
              type="submit"
              disabled={locked}
              className="relative flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-light-primary px-6 text-sm font-semibold text-white shadow-sm transition-[scale,background-color] duration-120 enabled:hover:bg-light-primary-container enabled:active:scale-[0.98] disabled:cursor-default"
            >
              {busy === "email" && <EdgeLight height={48} loop />}
              <span
                key={successName ? "done" : (busy ?? mode)}
                aria-live="polite"
                className="legit-label-in flex items-center gap-2"
              >
                {successName ? (
                  <>
                    <Icon name="check" size={18} />
                    {isId ? `Selamat datang, ${successName}!` : `Welcome, ${successName}!`}
                  </>
                ) : busy === "email" ? (
                  isId ? (
                    "Memproses..."
                  ) : (
                    "Please wait..."
                  )
                ) : (
                  <>
                    {mode === "login"
                      ? isId
                        ? "Masuk Sekarang"
                        : "Sign In"
                      : isId
                        ? "Buat Akun & Mulai Gratis"
                        : "Create Free Account"}
                    <Icon name="arrow_forward" size={16} />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Bottom Links */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant/60 pt-4 text-xs text-light-on-surface-variant">
            <Link
              href="/profil"
              className="inline-flex items-center gap-1 font-medium text-light-primary hover:underline"
            >
              <Icon name="person" size={14} />
              {isId ? "Pilih profil tersimpan" : "Saved device profiles"}
            </Link>
            {!isCloudMode && (
              <span className="font-mono text-[11px] text-light-outline">
                {isId ? "Mode Lokal Browser" : "Local Browser Mode"}
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
    </>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-light-surface-container-low text-sm text-light-on-surface-variant">
          Memuat...
        </div>
      }
    >
      <AuthPageInner />
    </Suspense>
  );
}
