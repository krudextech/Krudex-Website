/**
 * The assistant's face: a speech bubble with an antenna and two eyes that
 * blink. The bubble takes the text color; pass `eyes` to match whatever the
 * icon sits on.
 */
export default function BotIcon({
  className = 'h-6 w-6',
  eyes = 'fill-krudex-accent',
}: {
  className?: string;
  eyes?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <circle cx="12" cy="2.6" r="1.6" />
      <rect x="11.3" y="3.4" width="1.4" height="3" />
      <path d="M7.5 5.75h9A5 5 0 0 1 21.5 10.75v3.5a5 5 0 0 1-5 5h-3.7l-3.95 3.2a.8.8 0 0 1-1.3-.62v-2.58h-.05a5 5 0 0 1-5-5v-3.5a5 5 0 0 1 5-5Z" />
      <g className={`kx-bot-eyes ${eyes}`}>
        <rect x="7.7" y="10.3" width="2.4" height="4.4" rx="1.2" />
        <rect x="13.9" y="10.3" width="2.4" height="4.4" rx="1.2" />
      </g>
    </svg>
  );
}
