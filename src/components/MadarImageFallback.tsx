import { useEffect, useState, type CSSProperties } from "react";
import { Gem, Images, Store, UserRound } from "lucide-react";

type FallbackVariant = "product" | "trader" | "gallery" | "profile";

type MadarImageFallbackProps = {
  src?: string | null;
  alt?: string;
  variant: FallbackVariant;
  className?: string;
  loading?: "eager" | "lazy";
  imageStyle?: CSSProperties;
};

/** Consistent image fallback: a calm person avatar for profiles and branded stone marks for listings. */
export default function MadarImageFallback({
  src,
  alt = "",
  variant,
  className = "",
  loading = "lazy",
  imageStyle,
}: MadarImageFallbackProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src && !failed) {
    return <img className={className} src={src} alt={alt} loading={loading} style={imageStyle} onError={() => setFailed(true)} />;
  }

  const isProfile = variant === "profile";
  const Icon = variant === "trader" ? Store : variant === "gallery" ? Images : isProfile ? UserRound : Gem;
  const label = variant === "trader" ? "MADAR BUSINESS" : variant === "gallery" ? "MADAR SHOWROOM" : isProfile ? "" : "MADAR STONES";

  return (
    <div
      className={`madar-image-fallback madar-image-fallback-${variant} ${className}`}
      role="img"
      aria-label={alt || (isProfile ? "Default profile avatar" : label)}
      style={{
        ...imageStyle,
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        minWidth: 0,
        minHeight: 112,
        background: isProfile
          ? "linear-gradient(145deg, var(--surface-2), var(--surface))"
          : "radial-gradient(circle at 50% 42%, #3b3020 0%, #191713 58%, #100f0d 100%)",
        border: isProfile ? "1px solid var(--border)" : "1px solid rgba(201, 164, 92, .42)",
        boxSizing: "border-box",
      }}
    >
      <span
        aria-hidden="true"
        style={isProfile ? {
          width: "54%",
          aspectRatio: "1",
          borderRadius: "24%",
          display: "grid",
          placeItems: "center",
          color: "var(--muted)",
          background: "color-mix(in srgb, var(--muted) 10%, var(--surface))",
          border: "1px solid var(--border)",
        } : {
          width: "min(68%, 116px)",
          aspectRatio: "1",
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          color: "#d7b56d",
          border: "1px solid rgba(215,181,109,.9)",
          outline: "1px solid rgba(215,181,109,.24)",
          outlineOffset: "5px",
          background: "radial-gradient(circle, rgba(215,181,109,.16), rgba(0,0,0,.24) 68%)",
          boxShadow: "0 0 28px rgba(215,181,109,.14), inset 0 0 18px rgba(215,181,109,.1)",
        }}
      >
        <Icon size={isProfile ? 38 : 42} strokeWidth={1.45} />
      </span>
      {!isProfile && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 9,
            left: 8,
            right: 8,
            color: "#d7b56d",
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "2px",
            textAlign: "center",
            opacity: .88,
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
