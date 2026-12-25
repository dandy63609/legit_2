import React from "react";

/** Small law objects in the same ink and wash, each in a 100 × 100 box. */
export const ORNAMENTS = {
  scroll: (
    <>
      <path
        d="M50 2 C50 8 50 10 50 14"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path
        d="M26 24 C24 42 28 60 25 80 L75 80 C78 60 73 42 76 24Z"
        fill="#efe3c2"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path d="M60 25 C58 45 62 60 59 79 L75 80 C78 60 73 42 76 24Z" fill="#cdb688" opacity=".55" />
      <path
        d="M36 36 H64 M35 43 H66 M37 50 H60 M36 57 H52"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.5"
        opacity=".7"
      />
      <path
        d="M20 16 C16 17 16 27 20 28 H80 C84 27 84 17 80 16Z"
        fill="#dccb9f"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path d="M22 23 H78 V28 H20Z" fill="#a98f62" opacity=".45" />
      <path
        d="M19 76 C15 77 15 87 19 88 H81 C85 87 85 77 81 76Z"
        fill="#dccb9f"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path d="M21 83 H79 V88 H19Z" fill="#a98f62" opacity=".45" />
      <path
        d="M60 66 L56 82 L62 78 L66 84 L67 68Z"
        fill="#8f3a26"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
      <path
        d="M62 54 C67 52 73 55 74 60 C75 66 71 71 65 71 C59 71 55 67 55.500 62 C56 58 58 55 62 54Z"
        fill="#b5503a"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <text
        x="65"
        y="67.500"
        fontSize="13"
        fontWeight="700"
        textAnchor="middle"
        fontFamily="Georgia,serif"
        fill="#f3d9c4"
      >
        §
      </text>
    </>
  ),
  book: (
    <>
      <path
        d="M8 82 L12 34 L50 42 L88 34 L92 82 L50 90Z"
        fill="#2f5d22"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <path
        d="M50 44 C40 32 24 29 14 32 L11 77 C24 73 40 76 50 86Z"
        fill="#f1e6c8"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
      <path
        d="M50 44 C60 32 76 29 86 32 L89 77 C76 73 60 76 50 86Z"
        fill="#e6d7af"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
      <path d="M50 44 C46 40 43 37 39 35 L38 76 C43 78 47 81 50 86Z" fill="#b99d6c" opacity=".4" />
      <path
        d="M20 42 C27 41 34 42 40 46 M19.500 49 C27 48 34 49 40 53 M19 56 C27 55 34 56 39 60 M18.500 63 C24 62 28 62 32 64"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.5"
        opacity=".65"
      />
      <text
        x="70"
        y="66"
        fontSize="29"
        fontWeight="700"
        textAnchor="middle"
        fontFamily="Georgia,serif"
        fill="#1f5317"
      >
        §
      </text>
      <path
        d="M50 44 L50 88"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
      <path
        d="M56 82 C58 90 56 95 59 99 L62 94 L66 97 C64 91 64 86 63 79Z"
        fill="#b5503a"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </>
  ),
  gavel: (
    <>
      <path
        d="M22 88 C22 82 34 80 47 80 C60 80 72 82 72 88 C72 94 60 96 47 96 C34 96 22 94 22 88Z"
        fill="#8a6a45"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <path
        d="M23 88 C28 92 40 93 47 93 C56 93 68 92 71 88 C72 94 60 96 47 96 C34 96 22 94 23 88Z"
        fill="#5d4329"
        opacity=".6"
      />
      <g transform="rotate(-28 46 56)">
        <path
          d="M52 51 L98 53 C101 54 101 60 98 61 L52 62Z"
          fill="#a98357"
          stroke="#4a3018"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.3"
        />
        <path d="M54 58 L98 58 C100 59 99 61 98 61 L54 62Z" fill="#5d4329" opacity=".5" />
        <path
          d="M30 34 L56 34 L56 78 L30 78Z"
          fill="#a98357"
          stroke="#4a3018"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.4"
        />
        <path d="M47 34 H56 V78 H47Z" fill="#5d4329" opacity=".42" />
        <path
          d="M27 26 H59 V37 H27Z"
          fill="#c09a68"
          stroke="#4a3018"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.4"
        />
        <path
          d="M27 75 H59 V86 H27Z"
          fill="#c09a68"
          stroke="#4a3018"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.4"
        />
        <path d="M50 26 H59 V37 H50Z M50 75 H59 V86 H50Z" fill="#5d4329" opacity=".4" />
        <path
          d="M34 42 V70 M39 46 V66 M36 31 H46 M34 80 H44"
          fill="none"
          stroke="#4a3018"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="1.2"
          opacity=".6"
        />
      </g>
    </>
  ),
  quill: (
    <>
      <path
        d="M30 96 C38 74 52 46 84 8"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M86 5 C93 22 84 46 62 62 C58 65 52 67 46 68 C42 60 46 44 55 31 C63 19 74 9 86 5Z"
        fill="#f3ead2"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.3"
      />
      <path d="M86 5 C93 22 84 46 62 62 C58 65 52 67 46 68 C56 47 70 26 86 5Z" fill="#a9bf7c" opacity=".75" />
      <path
        d="M46 68 C56 47 70 26 84 8 M58 47 L70 45 M63 39 L77 36 M68 31 L81 27 M54 54 L62 54 M56 50 L52 42 M62 41 L58 32 M69 31 L66 23"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.4"
        opacity=".8"
      />
      <path d="M30 96 L33 86 L38 88Z" fill="#4a3018" />
      <path
        d="M10 98 C8 88 12 84 17 83 V78 H33 V83 C38 84 41 89 40 98Z"
        fill="#2f5d22"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.3"
      />
      <path d="M27 84 C33 84 38 88 38 97 H28Z" fill="#173f10" opacity=".55" />
      <path d="M15 79 H35" stroke="#4a3018" strokeLinejoin="round" strokeLinecap="round" strokeWidth="3" />
    </>
  ),
  sprout: (
    <>
      <path
        d="M50 98 C50 78 49 60 51 44"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="6.5"
      />
      <path
        d="M50 98 C50 78 49 60 51 44"
        fill="none"
        stroke="#8cb54a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M51 46 C36 48 20 40 14 20 C32 16 48 26 51 46Z"
        fill="#9cc257"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <path d="M51 46 C40 40 26 30 14 20 C20 40 36 48 51 46Z" fill="#6b9a3a" opacity=".55" />
      <path
        d="M51 45 C52 26 66 12 88 12 C88 32 72 46 51 45Z"
        fill="#8cb54a"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <path d="M51 45 C64 36 76 24 88 12 C88 32 72 46 51 45Z" fill="#567f2c" opacity=".55" />
      <path
        d="M51 46 C40 38 28 28 18 22 M51 45 C62 36 74 24 84 15"
        fill="none"
        stroke="#4a3018"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="1.4"
        opacity=".75"
      />
    </>
  ),
};
