/** The train, small enough for a menu. Its wheels touch the bottom edge. */
export function Cab({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 52 20" width="52" height="20" aria-hidden="true">
      <path d="M5 1H47Q50 1 50.6 4L52 11V15Q52 17 50 17H2Q0 17 0 15V11L1.4 4Q2 1 5 1Z" fill="#fff" stroke="#17212c" strokeWidth="1.4" />
      <path d="M4 4H8V10H2.6ZM11 4H16V10H11ZM18.5 4H23.5V10H18.5ZM28.5 4H33.5V10H28.5ZM36 4H41V10H36ZM44 4H48L49.4 10H44Z" fill="#17212c" />
      <path d="M.7 11.4H51.3V13.4H.7Z" fill="#1f5da6" /><path d="M.7 13.4H51.3V14.9H.7Z" fill="#e4482d" />
      <path d="M25.2 1H26.8V17H25.2Z" fill="#17212c" />
      <path d="M9 19.4A2.4 2.4 0 1 1 9 19.3ZM18 19.4A2.4 2.4 0 1 1 18 19.3ZM39 19.4A2.4 2.4 0 1 1 39 19.3ZM48 19.4A2.4 2.4 0 1 1 48 19.3Z" fill="#17212c" />
    </svg>
  );
}
