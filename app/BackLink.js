import Link from 'next/link';

export default function BackLink({ href, children, className = '' }) {
  return <Link href={href} className={('back-link ' + className).trim()}>
    <span className="back-link-icon" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M19 12H5m0 0 6 6m-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
    <span>{children}</span>
  </Link>;
}
