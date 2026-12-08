"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { INDONESIAN_CAMPUSES, type IndonesianCampus } from "@/data/campuses";

interface CampusComboboxProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  locale: "id" | "en";
  placeholder?: string;
  required?: boolean;
  inputClassName?: string;
}

function rankCampus(campus: IndonesianCampus, q: string): number {
  const name = campus.name.toLowerCase();
  const short = campus.short.toLowerCase();
  const city = campus.city.toLowerCase();

  if (short === q) return 0;
  if (name === q) return 1;
  if (short.startsWith(q)) return 2;
  if (name.startsWith(q)) return 3;
  // Match word boundary inside university name (e.g. "indonesia", "airlangga", "brawijaya")
  if (name.includes(` ${q}`) || name.includes(`-${q}`)) return 4;
  if (short.includes(q)) return 5;
  if (name.includes(q)) return 6;
  if (city.includes(q)) return 7;
  return 99;
}

export function CampusCombobox({
  id,
  value,
  onChange,
  locale,
  placeholder,
  required = false,
  inputClassName = "",
}: CampusComboboxProps) {
  const isId = locale === "id";
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);

  const query = value.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!query) {
      return INDONESIAN_CAMPUSES.slice(0, 40);
    }
    const stripped = query.replace(/^fh\s+/i, "").trim();
    const effective = stripped || query;
    return INDONESIAN_CAMPUSES.map((campus) => ({
      campus,
      score: rankCampus(campus, effective),
    }))
      .filter((entry) => entry.score < 99)
      .sort((a, b) => a.score - b.score || a.campus.name.localeCompare(b.campus.name))
      .slice(0, 30)
      .map((entry) => entry.campus);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const selectCampus = (campusName: string) => {
    onChange(campusName);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      setHighlightIndex(0);
      return;
    }

    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setHighlightIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setHighlightIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      if (filtered[highlightIndex]) {
        e.preventDefault();
        selectCampus(filtered[highlightIndex].name);
      } else {
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const hasExactMatch = filtered.some(
    (c) => c.name.toLowerCase() === query
  );

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          required={required}
          placeholder={
            placeholder ??
            (isId ? "Cari atau ketik nama kampus..." : "Search or type campus...")
          }
          onFocus={() => {
            setOpen(true);
            setHighlightIndex(0);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setHighlightIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full ${value ? "pr-14" : "pr-9"} ${inputClassName}`}
        />

        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
          {value ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={isId ? "Hapus pilihan kampus" : "Clear campus"}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange("");
                setOpen(true);
                setHighlightIndex(0);
              }}
              className="rounded-full p-1 text-light-outline transition-colors duration-120 hover:text-light-on-surface"
            >
              <Icon name="close" size={14} />
            </button>
          ) : null}
          <button
            type="button"
            tabIndex={-1}
            aria-label={isId ? "Buka daftar kampus" : "Toggle campus list"}
            onMouseDown={(e) => {
              e.preventDefault();
              setOpen((prev) => !prev);
            }}
            className="rounded-full p-1 text-light-outline transition-colors duration-120 hover:text-light-on-surface"
          >
            <span
              className={`inline-flex transition-transform duration-160 ${
                open ? "rotate-180" : "rotate-0"
              }`}
            >
              <Icon name="expand_more" size={16} />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={isId ? "Daftar kampus Indonesia" : "Indonesian campuses"}
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-56 overflow-y-auto rounded-[16px] border border-light-outline-variant bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(30,27,22,0.22)]"
        >
          {filtered.length > 0 ? (
            filtered.map((campus, idx) => {
              const isHighlighted = idx === highlightIndex;
              const isSelected =
                campus.name.toLowerCase() === value.trim().toLowerCase();
              return (
                <li
                  key={`${campus.name}-${campus.city}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectCampus(campus.name);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left transition-colors duration-100 ${
                    isHighlighted
                      ? "bg-light-surface-variant/85 text-light-primary"
                      : "text-light-on-surface hover:bg-light-surface-container-low"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium leading-snug">
                      {campus.name}
                    </p>
                    <p className="truncate text-[10.5px] text-light-on-surface-variant">
                      {campus.city}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-light-surface-container px-2 py-0.5 font-mono text-[10px] font-semibold text-light-primary">
                    {campus.short}
                  </span>
                </li>
              );
            })
          ) : null}

          {query && !hasExactMatch ? (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                selectCampus(value.trim());
              }}
              className="mt-0.5 flex cursor-pointer items-center gap-2 rounded-[10px] border-t border-light-outline-variant/50 px-3 py-2 text-xs text-light-on-surface-variant transition-colors duration-100 hover:bg-tunas-cream/70 hover:text-light-primary"
            >
              <Icon name="add" size={14} className="shrink-0 text-light-primary" />
              <span className="truncate">
                {isId ? `Gunakan "${value.trim()}"` : `Use "${value.trim()}"`}
              </span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
