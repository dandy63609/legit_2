"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import { CampusCombobox } from "@/components/ui/CampusCombobox";
import { Modal } from "@/components/ui/Modal";
import { useApp } from "@/context/AppContext";
import { TREE_MAP } from "@/data/trees";
import { TREE_IMAGE_MAP } from "@/lib/treeImages";
import { EASE_UI } from "@/lib/motion";
import type { DeviceProfileEntry } from "@/lib/localExtras";

const STATUS_OPTIONS = [
  "Mahasiswa Baru FH",
  "Mahasiswa Aktif",
  "Fresh Graduate",
  "Career Shifter",
];

export default function ProfilPage() {
  const router = useRouter();
  const {
    locale,
    currentUser,
    deviceProfiles,
    registerStudent,
    loginStudent,
    logoutStudent,
  } = useApp();
  const isId = locale === "id";

  const [manageMode, setManageMode] = useState(false);

  // Add account modal state
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState("");
  const [statusLabel, setStatusLabel] = useState("Mahasiswa Baru FH");
  const [semester, setSemester] = useState("5");
  const [password, setPassword] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // Switch profile modal (verify password for inactive saved profile)
  const [switchTarget, setSwitchTarget] = useState<DeviceProfileEntry | null>(
    null
  );
  const [switchPass, setSwitchPass] = useState("");
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  const handleCardClick = (profile: DeviceProfileEntry) => {
    if (manageMode) return;
    if (currentUser && currentUser.id === profile.id) {
      router.push("/dashboard");
      return;
    }
    setSwitchTarget(profile);
    setSwitchPass("");
    setSwitchError(null);
  };

  const handleSwitchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!switchTarget) return;
    if (!switchPass.trim()) {
      setSwitchError(
        isId ? "Masukkan kata sandi akun ini." : "Enter this account's password."
      );
      return;
    }
    setSwitching(true);
    setSwitchError(null);
    try {
      const res = await loginStudent(switchTarget.email, switchPass);
      if (!res.ok) {
        setSwitchError(
          isId
            ? "Kata sandi belum cocok. Coba lagi atau masuk lewat halaman Masuk."
            : "Password did not match. Try again or use the Sign In page."
        );
        return;
      }
      setSwitchTarget(null);
      router.push("/dashboard");
    } finally {
      setSwitching(false);
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (
      !name.trim() ||
      !email.trim() ||
      !university.trim() ||
      password.length < 6
    ) {
      setAddError(
        isId
          ? "Lengkapi semua kolom dan gunakan kata sandi minimal 6 karakter."
          : "Complete all fields with a password of at least 6 characters."
      );
      return;
    }
    setAdding(true);
    try {
      const res = await registerStudent({
        name: name.trim(),
        email: email.trim(),
        university: university.trim(),
        semester: semester || statusLabel,
        password,
      });
      if (!res.ok) {
        setAddError(
          res.code === "email_taken"
            ? isId
              ? "Email sudah terdaftar. Pilih profil atau masuk dari halaman Masuk."
              : "Email is already registered."
            : isId
              ? "Gagal membuat profil belajar."
              : "Could not create learning profile."
        );
        return;
      }
      setAddOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      router.push("/quiz");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="legit-route-enter relative flex min-h-screen flex-col justify-between overflow-hidden bg-light-background">
      {/* Stitch 03 Atmospheric Botanical Hills Backdrop (NO public navbar!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <img
          src="/images/hero_forest.jpg"
          alt=""
          className="h-full w-full object-cover object-bottom opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-background/95 via-tunas-cream/65 to-light-background/30" />
      </div>

      {/* Stitch 03 Minimal Top Utility Bar (Keluar | Kelola) */}
      <header className="relative z-10 w-full">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-6">
          {currentUser ? (
            <button
              type="button"
              onClick={async () => {
                await logoutStudent();
                router.push("/auth");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 text-xs font-medium text-light-on-surface-variant shadow-xs transition-[border-color,color] duration-120 hover:border-light-primary hover:text-light-primary sm:py-2"
            >
              <Icon name="logout" size={15} />
              <span>{isId ? "Keluar" : "Sign Out"}</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 text-xs font-medium text-light-on-surface-variant shadow-xs transition-[border-color,color] duration-120 hover:border-light-primary hover:text-light-primary sm:py-2"
            >
              <Icon name="arrow_back" size={15} />
              <span>{isId ? "Masuk" : "Sign In"}</span>
            </Link>
          )}

          <button
            type="button"
            aria-pressed={manageMode}
            onClick={() => setManageMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-xs transition-[background-color,border-color,color] duration-120 sm:py-2 ${
              manageMode
                ? "border-light-primary bg-light-primary text-white"
                : "border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
            }`}
          >
            <Icon name={manageMode ? "check" : "edit"} size={14} />
            <span className="sm:hidden">
              {manageMode
                ? isId
                  ? "Selesai"
                  : "Done"
                : isId
                  ? "Kelola"
                  : "Manage"}
            </span>
            <span className="hidden sm:inline">
              {manageMode
                ? isId
                  ? "Selesai kelola"
                  : "Done managing"
                : isId
                  ? "Kelola profil"
                  : "Manage profiles"}
            </span>
          </button>
        </div>
      </header>

      {/* Main Centered Profile Chooser (Exact Stitch 03 Mobile 2-col & Desktop 3-col) */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-6 sm:px-6 sm:py-8">
        <div className="flex w-full max-w-3xl flex-col items-center gap-6 text-center sm:gap-8">
          {/* Brand Wordmark + Heading */}
          <div className="flex flex-col items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 opacity-85 transition-opacity hover:opacity-100"
            >
              <img
                src="/images/legit-emblem.png"
                alt="Logo Legit"
                className="h-6 w-6 object-contain sm:h-7 sm:w-7"
              />
              <span className="font-display text-xl font-semibold tracking-tight text-light-primary sm:text-2xl">
                Legit
              </span>
            </Link>

            <div className="flex flex-col gap-1 sm:gap-1.5">
              <h1 className="font-display text-[28px] font-semibold leading-tight text-light-on-surface text-balance sm:text-[40px]">
                {isId ? "Siapa yang belajar hari ini?" : "Who is learning today?"}
              </h1>
              <p className="mx-auto max-w-xs text-sm text-light-on-surface-variant text-pretty sm:max-w-md sm:text-base">
                {isId
                  ? "Pilih profil untuk melanjutkan perjalanan Pohon Karier Hukum."
                  : "Choose a profile to continue your Legal Career Tree journey."}
              </p>
            </div>
          </div>

          {/* Profile Cards Grid (Mobile: 2-col balanced with centered odd card; Desktop: 3-col) */}
          {deviceProfiles.length > 0 ? (
            <div className="grid w-full grid-cols-2 items-stretch gap-3.5 sm:grid-cols-3 sm:gap-5">
              {deviceProfiles.map((profile, idx) => {
                const isActive = currentUser?.id === profile.id;
                const tree = profile.primaryTreeId
                  ? TREE_MAP[profile.primaryTreeId]
                  : null;
                const isOddLastOnMobile =
                  deviceProfiles.length % 2 === 1 &&
                  idx === deviceProfiles.length - 1;

                return (
                  <motion.div
                    key={profile.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: idx * 0.04,
                      ease: EASE_UI,
                    }}
                    className={`relative h-full ${
                      isOddLastOnMobile
                        ? "col-span-2 mx-auto w-full max-w-[180px] sm:col-span-1 sm:max-w-none"
                        : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCardClick(profile)}
                      className={`flex h-full w-full flex-col items-center justify-center gap-2.5 rounded-xl border bg-light-surface p-4 text-center shadow-xs transition-[transform,border-color] duration-120 hover:-translate-y-0.5 hover:border-light-primary active:scale-[0.985] sm:gap-3 sm:p-6 ${
                        isActive
                          ? "border-light-primary ring-2 ring-light-primary/15"
                          : "border-light-outline-variant"
                      }`}
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-tunas-cream sm:h-20 sm:w-20">
                        <img
                          src={
                            tree
                              ? TREE_IMAGE_MAP[tree.id]
                              : "/images/tunas-avatar.png"
                          }
                          alt={profile.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold text-light-on-surface sm:text-base">
                          {profile.name}
                        </span>
                        <span className="line-clamp-1 text-xs text-light-on-surface-variant">
                          {profile.university} · Sem {profile.semester}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          isActive
                            ? "bg-light-primary text-white"
                            : "bg-light-surface-variant text-light-on-surface-variant"
                        }`}
                      >
                        {tree
                          ? tree.treeName[locale]
                          : isActive
                            ? isId
                              ? "Profil Aktif"
                              : "Active"
                            : isId
                              ? "Siap Mulai"
                              : "Ready"}
                      </span>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="w-full max-w-sm rounded-2xl border border-dashed border-light-outline-variant bg-white/85 p-6 text-center shadow-xs">
              <img
                src="/images/tunas-hero.png"
                alt="Tunas"
                className="mx-auto h-16 w-16 object-contain"
              />
              <p className="mt-3 text-sm font-semibold text-light-on-surface">
                {isId
                  ? "Belum ada profil tersimpan di perangkat ini"
                  : "No saved profiles on this device yet"}
              </p>
              <p className="mt-1 text-xs text-light-on-surface-variant">
                {isId
                  ? "Tambahkan akun belajar baru atau masuk lewat halaman Masuk."
                  : "Add a new learning profile or sign in from the Auth page."}
              </p>
            </div>
          )}

          {/* Add Profile Pill Button (Exact Stitch 03 + Tambah akun) */}
          <div className="flex flex-col items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 text-sm font-semibold text-light-on-surface shadow-xs transition-[border-color,background-color] duration-120 hover:border-light-primary hover:bg-tunas-cream"
            >
              <Icon name="add" size={16} />
              <span>{isId ? "Tambah akun" : "Add account"}</span>
            </button>
            {manageMode ? (
              <p className="text-xs text-light-on-surface-variant">
                {isId
                  ? "Gunakan tombol Keluar di kiri atas untuk berganti sesi utama."
                  : "Use Sign Out at top-left to switch primary account."}
              </p>
            ) : null}
          </div>
        </div>
      </main>

      {/* Quiet Stitch 03 Footer */}
      <footer className="relative z-10 w-full px-5 py-4 text-center sm:px-6 sm:py-5">
        <p className="text-xs text-light-on-surface-variant">
          {isId
            ? "Simpan hingga 5 profil belajar dalam satu perangkat."
            : "Save up to 5 learning profiles on this device."}
        </p>
      </footer>

      {/* Modal: Add Account (Stitch 03 Tambah akun belajar) */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        badge={isId ? "Profil Baru" : "New Profile"}
        title={isId ? "Tambah akun belajar" : "Add learning account"}
      >
        <form onSubmit={handleAddAccount} className="space-y-3.5" noValidate>
          <div>
            <label
              htmlFor="add-name"
              className="mb-1 block text-xs font-medium text-light-on-surface"
            >
              {isId ? "Nama profil" : "Profile name"}
            </label>
            <input
              id="add-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isId ? "Mis. Dimas Pratama" : "e.g. Dimas Pratama"}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
              required
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-light-on-surface">
              {isId ? "Status belajar" : "Learning status"}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatusLabel(opt)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors duration-120 ${
                    statusLabel === opt
                      ? "border-light-primary bg-tunas-cream text-light-primary"
                      : "border-light-outline-variant bg-light-surface text-light-on-surface-variant"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label
                htmlFor="add-email"
                className="mb-1 block text-xs font-medium text-light-on-surface"
              >
                Email
              </label>
              <input
                id="add-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dimas@fh.ac.id"
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label
                htmlFor="add-sem"
                className="mb-1 block text-xs font-medium text-light-on-surface"
              >
                Semester
              </label>
              <input
                id="add-sem"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="add-univ"
              className="mb-1 block text-xs font-medium text-light-on-surface"
            >
              {isId ? "Nama Kampus" : "Campus / University"}
            </label>
            <CampusCombobox
              id="add-univ"
              value={university}
              onChange={setUniversity}
              locale={locale}
              required
              placeholder={
                isId
                  ? "Cari kampus (cth. UI, UGM, UNAIR...)"
                  : "Search campus (e.g. UI, UGM, UNAIR...)"
              }
              inputClassName="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="add-pass"
              className="mb-1 block text-xs font-medium text-light-on-surface"
            >
              {isId ? "Kata sandi" : "Password"}
            </label>
            <input
              id="add-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isId ? "Minimal 6 karakter" : "At least 6 characters"}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
              required
            />
          </div>

          {addError ? (
            <p className="rounded-lg bg-light-error-container px-3 py-2 text-xs font-medium text-light-on-error-container">
              {addError}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-xs font-semibold text-light-on-surface"
            >
              {isId ? "Batal" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={adding}
              className="rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-white hover:bg-light-primary-container disabled:opacity-60"
            >
              {adding
                ? isId
                  ? "Menyimpan..."
                  : "Saving..."
                : isId
                  ? "Simpan Profil"
                  : "Save Profile"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Switch to Inactive Saved Profile */}
      <Modal
        open={Boolean(switchTarget)}
        onClose={() => setSwitchTarget(null)}
        badge={isId ? "Beralih Akun" : "Switch Account"}
        title={switchTarget?.name || ""}
      >
        {switchTarget ? (
          <form onSubmit={handleSwitchSubmit} className="space-y-4">
            <p className="text-sm text-light-on-surface-variant">
              {isId
                ? `Masukkan kata sandi untuk ${switchTarget.email} guna membuka dashboard profil ini.`
                : `Enter the password for ${switchTarget.email} to open this profile's dashboard.`}
            </p>
            <div>
              <label
                htmlFor="switch-pass"
                className="mb-1 block text-xs font-medium text-light-on-surface-variant"
              >
                {isId ? "Kata Sandi" : "Password"}
              </label>
              <input
                id="switch-pass"
                type="password"
                value={switchPass}
                onChange={(e) => setSwitchPass(e.target.value)}
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:bg-white focus:outline-none"
                autoFocus
              />
            </div>
            {switchError ? (
              <p className="rounded-lg bg-light-error-container px-3 py-2 text-xs font-medium text-light-on-error-container">
                {switchError}
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSwitchTarget(null)}
                className="rounded-full border border-light-outline-variant px-4 py-2 text-xs font-semibold text-light-on-surface-variant"
              >
                {isId ? "Batal" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={switching}
                className="rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-white hover:bg-light-primary-container disabled:opacity-60"
              >
                {switching
                  ? isId
                    ? "Memeriksa..."
                    : "Signing in..."
                  : isId
                    ? "Buka Profil"
                    : "Open Profile"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
