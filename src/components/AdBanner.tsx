interface AdBannerProps {
  slot?: string;
  className?: string;
  size?: "small" | "medium" | "large";
}

/**
 * Advertising placements have been disabled across the product.
 * Keep this no-op component so legacy page imports do not break while those
 * pages are gradually simplified.
 */
const AdBanner = (props: AdBannerProps) => {
  void props;
  return null;
};

export default AdBanner;
