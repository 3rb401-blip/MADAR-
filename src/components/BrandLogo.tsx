import type { Language, Theme } from "../app/constants";
import { LOGO_URL } from "../app/constants";

export default function BrandLogo({ language, theme }: { language: Language; theme: Theme }) {
  const isArabic = language === "AR";

  return (
    <span
      className={`brand-lockup ${isArabic ? "brand-ar" : "brand-en"}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <img
        className="brand-logo"
        src={theme === "light" ? "/madar-icon-light.svg?v=1" : LOGO_URL + "?v=7"}
        alt="MADAR - Empire of Stones"
      />

      <span className="brand-copy">
        <strong>MADAR</strong>
        <span className="brand-arabic-name">
          إمبراطورية الأحجار
        </span>
        <small>EMPIRE OF STONES</small>
      </span>
    </span>
  );
}
