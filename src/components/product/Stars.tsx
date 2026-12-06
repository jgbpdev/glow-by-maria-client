export function Stars({ rating, count, className = '' }: { rating: number; count?: number; className?: string }) {
  if (!rating) {
    return <div className={`text-sm tracking-wider text-[#e2b13c] opacity-35 ${className}`} aria-label="No reviews yet">★★★★★</div>;
  }
  const full = Math.round(rating);
  return (
    <div className={`text-sm tracking-wider text-[#e2b13c] ${className}`} aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(full)}{'☆'.repeat(5 - full)}
      {count != null && <small className="ml-1 tracking-normal text-muted">({count})</small>}
    </div>
  );
}
