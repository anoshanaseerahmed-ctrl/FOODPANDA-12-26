import React from 'react';

export function OneBiteLogo({ size = 'md', showTagline = false }) {
  const dimensions =
    size === 'lg'
      ? 'h-12 w-12'
      : size === 'sm'
      ? 'h-8 w-8'
      : 'h-10 w-10';

  const textSize =
    size === 'lg'
      ? 'text-3xl'
      : size === 'sm'
      ? 'text-xl'
      : 'text-2xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 80 72"
        className={`${dimensions} shrink-0 drop-shadow-sm`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="1Bite burger and chilled fizzy drink logo"
      >
        <defs>
          <mask id="burger-bite-mask">
            <rect width="80" height="72" fill="white" />
            {/* Iconic bite mark taken out of the upper-right bun */}
            <circle cx="43" cy="20" r="7.5" fill="black" />
            <circle cx="47" cy="27" r="5" fill="black" />
            <circle cx="37" cy="15" r="4.5" fill="black" />
          </mask>
        </defs>

        {/* Back layer: Ice-cold fizzy drink cup + straw */}
        <g transform="translate(36, 4)">
          {/* Angled Fiery Chili Red Straw */}
          <path
            d="M23 14L29 2.5L35 1"
            stroke="#E11D48"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Dome / Ice Lid */}
          <path
            d="M9 17C9 11.5 14.4 7 21 7C27.6 7 33 11.5 33 17H9Z"
            fill="#FFFFFF"
            stroke="#1C1917"
            strokeWidth="2.4"
          />
          {/* Cup Body */}
          <path
            d="M10 18H32L29.2 54C29 56.2 27.2 58 25 58H17C14.8 58 13 56.2 12.8 54L10 18Z"
            fill="#059669"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Refreshing white fizz highlight stripe */}
          <path
            d="M14.5 23L16.2 51"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Fizzy bubbles */}
          <circle cx="23" cy="28" r="2" fill="#FFFBEB" />
          <circle cx="26.5" cy="36" r="1.5" fill="#FFFBEB" />
          <circle cx="21" cy="43" r="1.8" fill="#FFFBEB" />
          <circle cx="24" cy="12" r="1.4" fill="#059669" />
          {/* Rim */}
          <rect
            x="8"
            y="16"
            width="26"
            height="4"
            rx="2"
            fill="#FFFBEB"
            stroke="#1C1917"
            strokeWidth="2"
          />
        </g>

        {/* Front layer: Gourmet melted-cheese burger with bite mark */}
        <g>
          {/* Top Sesame Bun with Bite Mask */}
          <g mask="url(#burger-bite-mask)">
            <path
              d="M6 34C6 21 15 14 27.5 14C40 14 49 21 49 34H6Z"
              fill="#F59E0B"
              stroke="#1C1917"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Sesame seeds */}
            <ellipse cx="18" cy="23" rx="2.2" ry="1.2" transform="rotate(-18 18 23)" fill="#FFFBEB" />
            <ellipse cx="27" cy="20" rx="2.2" ry="1.2" transform="rotate(10 27 20)" fill="#FFFBEB" />
            <ellipse cx="23" cy="28" rx="2.2" ry="1.2" transform="rotate(-6 23 28)" fill="#FFFBEB" />
          </g>
          {/* Clean stroke along the bite edge */}
          <path
            d="M34 15.6C35.2 18.8 38.5 21.8 41.5 22.8C42.2 26 45.2 29.2 48.2 31.2"
            stroke="#1C1917"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Fresh Emerald Mint Lettuce Wave */}
          <path
            d="M5 35C8 32 12 37 16 34C20 31 24 37 28 34C32 31 36 37 40 34C44 31 48 35 50 35"
            stroke="#059669"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Seared Gourmet Beef Patty */}
          <rect
            x="6"
            y="38"
            width="43"
            height="10"
            rx="5"
            fill="#1C1917"
          />

          {/* Melted Golden Cheddar Cheese Drip */}
          <path
            d="M8 37H47L43 44.5C42 46.4 39.2 46.2 38.5 44.2L37.4 41.2L33.5 47.2C32.4 48.8 29.8 48.6 29.1 46.7L27.5 42L22 45.5C20.5 46.5 18.5 45.4 18.5 43.6V41L12.5 44.2C10.8 45.1 8.8 43.9 8.6 42L8 37Z"
            fill="#F59E0B"
            stroke="#1C1917"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Chili Sauce Accent */}
          <path
            d="M11 49.5H44"
            stroke="#E11D48"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Bottom Brioche Bun */}
          <path
            d="M7 51H48V54C48 58.4 44.4 62 40 62H15C10.6 62 7 58.4 7 54V51Z"
            fill="#F59E0B"
            stroke="#1C1917"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      <div className="leading-none">
        <div className={`font-display font-black tracking-tight ${textSize} text-[#1C1917]`}>
          <span>1</span>
          <span className="text-[#E11D48]">Bite</span>
        </div>
        {showTagline && (
          <p className="text-[11px] font-semibold tracking-wide text-[#059669] uppercase mt-0.5">
            Karachi Eats &amp; Fizz
          </p>
        )}
      </div>
    </div>
  );
}
