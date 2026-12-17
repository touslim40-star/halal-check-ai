interface AdBannerProps {
  slot?: string;
  className?: string;
  size?: "small" | "medium" | "large";
}

// Monetag's zone tag is page-level, not an inline banner. Keep existing call
// sites compatible without reserving empty space or requesting invalid slots.
const AdBanner = (_props: AdBannerProps) => null;

export default AdBanner;
