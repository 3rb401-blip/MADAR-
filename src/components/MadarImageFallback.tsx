import { useEffect, useState } from "react";
import { Gem, Images, Store, UserRound } from "lucide-react";

type FallbackVariant = "product" | "trader" | "gallery" | "profile";

type MadarImageFallbackProps = {
  src?: string | null;
  alt?: string;
  variant: FallbackVariant;
  className?: string;
  loading?: "eager" | "lazy";
};

/** Premium gold MADAR image treatment used whenever uploaded media is absent or unavailable. */
export default function MadarImageFallback({
  src,
  alt = "",
  variant,
  className = "",
  loading = "lazy",
}: MadarImageFallbackProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src && !failed) {
    return <img className={className} src={src} alt={alt} loading={loading} onError={() => setFailed(true)} />;
  }

  const Icon = variant === "trader" ? Store : variant === "gallery" ? Images : variant === "profile" ? UserRound : Gem;
  const label = variant === "trader" ? "MADAR BUSINESS" : variant === "gallery" ? "MADAR SHOWROOM" : variant === "profile" ? "MADAR MEMBER" : "MADAR STONES";

  return (
    <div
      className={`madar-image-fallback madar-image-fallback-${variant} ${className}`}
      role="img"
      aria-label={alt || label}
      style={{
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        minWidth: 0,
        minHeight: 112,
        background: "radial-gradient(circle at 50% 42%, #3b3020 0%, #191713 58%, #100f0d 100%)",
        border: "1px solid rgba(201, 164, 92, .42)",
        boxSizing: "border-box",
      }}
    >
      <span
        aria-hidden="true"
        style={{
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
        <Icon size={variant === "profile" ? 34 : 42} strokeWidth={1.35} />
      </span>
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
    </div>
  );
}
