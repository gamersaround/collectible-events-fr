/** Compact original calendar-app marks (not official brand assets). */

const iconClass = "h-[18px] w-[18px] shrink-0";

export function GoogleCalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClass}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="24" height="24" rx="5" fill="#fff" />
      <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#fff" stroke="#DADCE0" strokeWidth="1" />
      <path d="M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5Z" fill="#fff" />
      <path d="M6 3.5h12A2.5 2.5 0 0 1 20.5 6v3.2H3.5V6A2.5 2.5 0 0 1 6 3.5Z" fill="#1A73E8" />
      <path d="M20.5 9.2V6A2.5 2.5 0 0 0 18 3.5h-1.2L20.5 9.2Z" fill="#EA4335" />
      <path d="M3.5 18A2.5 2.5 0 0 0 6 20.5h3.4L3.5 14.2V18Z" fill="#34A853" />
      <path d="M20.5 14.6 14.2 20.5H18a2.5 2.5 0 0 0 2.5-2.5v-3.4Z" fill="#FBBC04" />
      <text
        x="12"
        y="17.2"
        textAnchor="middle"
        fill="#1A73E8"
        fontSize="9"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        31
      </text>
    </svg>
  );
}

export function AppleCalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClass}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="24" height="24" rx="5.5" fill="#fff" />
      <rect x="1.25" y="1.25" width="21.5" height="21.5" rx="5" fill="#fff" stroke="#E5E5EA" strokeWidth="1.1" />
      <path d="M6.4 1.25h11.2c2.4 0 4.15 1.3 4.15 4.05V8.2H2.25V5.3c0-2.75 1.75-4.05 4.15-4.05Z" fill="#FF3B30" />
      <rect x="6.1" y="2.35" width="1.7" height="3.1" rx="0.85" fill="#fff" />
      <rect x="16.2" y="2.35" width="1.7" height="3.1" rx="0.85" fill="#fff" />
      <text
        x="12"
        y="18"
        textAnchor="middle"
        fill="#1C1C1E"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
      >
        31
      </text>
    </svg>
  );
}

export function OutlookCalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClass}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="24" height="24" rx="5" fill="#0F6CBD" />
      <rect x="8.2" y="5.4" width="12.3" height="13.2" rx="1.4" fill="#fff" />
      <rect x="8.2" y="5.4" width="12.3" height="3.2" rx="1.2" fill="#28A8EA" />
      <rect x="8.2" y="7.4" width="12.3" height="1.2" fill="#28A8EA" />
      <path d="M10.2 10.4h1.55v1.45H10.2zm2.35 0H14.1v1.45h-1.55zm2.35 0h1.55v1.45H14.9zM10.2 12.7h1.55V14.15H10.2zm2.35 0H14.1V14.15h-1.55zm2.35 0h1.55V14.15H14.9zM10.2 15h1.55v1.45H10.2zm2.35 0H14.1V16.45h-1.55z" fill="#0F6CBD" />
      <rect x="2.4" y="8.1" width="9.4" height="9.4" rx="1.6" fill="#0A5CA8" />
      <rect x="3.15" y="8.85" width="7.9" height="7.9" rx="1.2" fill="#28A8EA" />
      <text
        x="7.1"
        y="15.05"
        textAnchor="middle"
        fill="#fff"
        fontSize="6.4"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        O
      </text>
    </svg>
  );
}

export function IcsFileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClass}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="2.5" width="16" height="19" rx="2.2" fill="#F4F4F5" stroke="#A1A1AA" strokeWidth="1.2" />
      <path d="M14 2.5v5.2h5.2" fill="#E4E4E7" stroke="#A1A1AA" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 13.2h8M8 16.4h5.5" stroke="#71717A" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
