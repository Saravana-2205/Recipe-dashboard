function StarRating({ rating }) {
  const numericRating = Number(rating) || 0;

  const fullStars = Math.floor(numericRating);
  const hasHalfStar = numericRating % 1 !== 0;

  return (
    <div className="stars">
      {"★".repeat(fullStars)}
      {hasHalfStar && "☆"}
      {"☆".repeat(5 - fullStars - (hasHalfStar ? 1 : 0))}
    </div>
  );
}

export default StarRating;
