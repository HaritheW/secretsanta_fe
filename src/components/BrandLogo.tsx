type BrandLogoProps = {
  className?: string
  imgClassName?: string
  alt?: string
}

export function BrandLogo({
  className = 'h-10 w-10 rounded-xl',
  imgClassName = 'h-full w-full object-cover',
  alt = 'Company logo',
}: BrandLogoProps) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-gold/30 bg-white shadow-[0_0_24px_rgba(201,162,39,0.18)] ${className}`}
    >
      <img src="/thumb.png" alt={alt} className={imgClassName} draggable={false} />
    </div>

  )
}
