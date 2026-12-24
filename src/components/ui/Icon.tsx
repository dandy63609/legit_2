import React from "react";

export type IconName =
  | "add"
  | "add_circle"
  | "arrow_back"
  | "arrow_downward"
  | "arrow_forward"
  | "arrow_upward"
  | "auto_awesome"
  | "autoplay"
  | "balance"
  | "bolt"
  | "calendar"
  | "chat"
  | "check"
  | "check_circle"
  | "checklist"
  | "chevron_left"
  | "chevron_right"
  | "close"
  | "copy"
  | "delete"
  | "eco"
  | "edit"
  | "event"
  | "expand_more"
  | "external"
  | "forest"
  | "gavel"
  | "home"
  | "lock"
  | "logout"
  | "mail"
  | "menu_book"
  | "monitoring"
  | "notifications"
  | "park"
  | "pause"
  | "person"
  | "play"
  | "publish"
  | "refresh"
  | "school"
  | "search"
  | "spa"
  | "translate"
  | "verified"
  | "visibility"
  | "visibility_off"
  | "workspace_premium";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

const PATHS: Record<IconName, React.ReactNode> = {
  add: <path d="M12 5v14M5 12h14" />,
  add_circle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  arrow_back: <path d="M19 12H5M12 19l-7-7 7-7" />,
  arrow_downward: <path d="M12 5v14M19 12l-7 7-7-7" />,
  arrow_forward: <path d="M5 12h14M12 5l7 7-7 7" />,
  arrow_upward: <path d="M12 19V5M5 12l7-7 7 7" />,
  auto_awesome: (
    <>
      <path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8L10 4z" />
      <path d="M18.5 3v4M16.5 5h4M18.5 16v4M16.5 18h4" />
    </>
  ),
  autoplay: (
    <>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
      <polygon points="10,9 15,12 10,15" fill="currentColor" stroke="none" />
    </>
  ),
  balance: (
    <>
      <path d="M12 3v18M5 7h14M7 7l-3 7h6l-3-7zm10 0l-3 7h6l-3-7zM8 21h8" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4V5z" />,
  check: <path d="M5 13l4 4L19 7" />,
  check_circle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.5l2.3 2.3 4.7-5.3" />
    </>
  ),
  checklist: (
    <>
      <path d="M3.5 7l1.8 1.8L8.5 5.5M3.5 13l1.8 1.8 3.2-3.3M3.5 19l1.8 1.8 3.2-3.3M12 7h9M12 13h9M12 19h9" />
    </>
  ),
  chevron_left: <path d="M15 18l-6-6 6-6" />,
  chevron_right: <path d="M9 18l6-6-6-6" />,
  close: <path d="M18 6L6 18M6 6l12 12" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  delete: (
    <>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
    </>
  ),
  eco: (
    <>
      <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20c4 0 8-3 10-12z" />
      <path d="M12 14c-2.5 1-4.5 2.8-6 5" />
    </>
  ),
  edit: <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />,
  event: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18M12 14h4v4h-4z" />
    </>
  ),
  expand_more: <path d="M6 9l6 6 6-6" />,
  external: (
    <>
      <path d="M14 3h7v7M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  forest: (
    <>
      <path d="M9 17H4l3.5-5H5l4-6 4 6h-2.5L14 17H9zm0 0v4" />
      <path d="M16 17h4l-2.5-4h2L16 8l-1.8 2.8M16 17v4" />
    </>
  ),
  gavel: (
    <>
      <path d="M14 13l-8.5 8.5M12.5 5.5l6 6M9 9l6 6M15.5 2.5l6 6-3 3-6-6 3-3zM2 21h9" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5z" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  menu_book: (
    <>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5zM22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5z" />
    </>
  ),
  monitoring: <path d="M3 20h18M4 15l5-5 4 3 7-8M16 5h4v4" />,
  notifications: (
    <>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  park: (
    <>
      <path d="M12 3l5 7h-3l4 6H6l4-6H7l5-7zM12 16v5M9 21h6" />
    </>
  ),
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="M8 5l11 7-11 7V5z" />,
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
    </>
  ),
  publish: <path d="M5 4h14M12 20V8M7 13l5-5 5 5" />,
  refresh: (
    <>
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </>
  ),
  school: (
    <>
      <path d="M12 3L2 8.5 12 14l10-5.5L12 3z" />
      <path d="M6 10.7V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.3M22 8.5V15" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </>
  ),
  spa: (
    <>
      <path d="M12 21c-4.5-1.5-7-5.5-7-10 3.5 0 5.5 2 7 5 1.5-3 3.5-5 7-5 0 4.5-2.5 8.5-7 10z" />
      <path d="M12 16c-1.5-4-1.5-8 0-12 1.5 4 1.5 8 0 12z" />
    </>
  ),
  translate: (
    <>
      <path d="M4 6h10M9 4v2m3 0c-.8 4-3.5 7.5-7 9.5M6 9c1.2 2.4 3.2 4.6 6 6.2M13 20l4-10 4 10M14.3 17h5.4" />
    </>
  ),
  verified: (
    <>
      <path d="M12 2l2.4 2.4 3.4-.5.5 3.4L21 9.7l-1.5 3 1.5 3-2.7 2.4-.5 3.4-3.4-.5L12 22l-2.4-2.4-3.4.5-.5-3.4L3 14.3l1.5-3L3 8.3l2.7-2.4.5-3.4 3.4.5L12 2z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  visibility: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  visibility_off: (
    <>
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M2 2l20 20" />
    </>
  ),
  workspace_premium: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" />
    </>
  ),
};

export function Icon({ name, size = 18, className = "" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}
