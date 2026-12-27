/** Theme-aware monochrome face mask used for anonymous/masked actions. */
export default function MaskIcon({ className = 'h-5 w-5', title }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      className={`text-slate-900 ${className}`}
    >
      {title && <title>{title}</title>}
      <path
        d="M128 15 190 40 216 95 208 157 180 207 128 239 76 207 48 157 40 95 66 40Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M128 34 184 56 198 101 190 153 168 190 128 217 88 190 66 153 58 101 72 56Z"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.65"
      />
      <path d="M85 72 110 64 128 78 146 64 171 72" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 108 80 91 112 103 108 125 78 132 60 117Z" fill="currentColor" />
      <path d="M196 108 176 91 144 103 148 125 178 132 196 117Z" fill="currentColor" />
      <path d="M128 124 116 151 128 160 140 151Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
      <path d="M91 177H165M101 188H155M113 199H143" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
