import Image from 'next/image';

export default function BrandLogo({ className = '' }) {
  return <Image className={`brand-logo ${className}`} src="/wave-club-logo.png" alt="Wave Club Urban Wear" width={730} height={393} unoptimized />;
}
