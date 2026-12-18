export interface WishlistIconProps {
  readonly filled?: boolean;
  readonly className?: string;
}

export function WishlistIcon({ filled = false, className }: WishlistIconProps) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.5 13.57 12 21l-7.5-7.43A5.25 5.25 0 0 1 12 6.3a5.25 5.25 0 0 1 7.5 7.27Z" />
    </svg>
  );
}
