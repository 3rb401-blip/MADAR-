
import React from "react";

const stages = [
  {
    number: "01",
    title: "النشأة في أعماق الأرض",
    english: "BIRTH OF STONE",
    description: "تبدأ الحكاية داخل الأرض، حيث تتكون الصخور الجيرية عبر ملايين السنين.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "02",
    title: "التحول إلى رخام",
    english: "METAMORPHOSIS",
    description: "تؤدي الحرارة والضغوط الجيولوجية إلى إعادة تبلور الحجر الجيري وتكوين الرخام.",
    image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "03",
    title: "اكتشاف المحاجر",
    english: "QUARRY DISCOVERY",
    description: "تبدأ رحلة البحث عن عروق الرخام وتقييم مواقع الخامات الطبيعية.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "04",
    title: "الاستخراج من الجبل",
    english: "EXTRACTION",
    description: "تُستخرج الكتل الحجرية من المحجر بعناية للحفاظ على قيمتها الطبيعية.",
    image: "https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "05",
    title: "الكتل الخام",
    english: "RAW BLOCKS",
    description: "تظهر الكتل بألوانها وعروقها الطبيعية، ولكل كتلة شخصية مختلفة.",
    image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "06",
    title: "النقل والتوريد",
    english: "TRANSPORTATION",
    description: "تنتقل الكتل من المحاجر إلى مصانع التجهيز والتصنيع.",
    image: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "07",
    title: "التقطيع إلى ألواح",
    english: "SLAB CUTTING",
    description: "تتحول الكتلة الضخمة إلى ألواح تكشف امتداد العروق والتكوينات الداخلية.",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "08",
    title: "المعالجة والتجهيز",
    english: "STONE TREATMENT",
    description: "تُجهز الألواح وتُعالج وفق طبيعة الحجر ومتطلبات الاستخدام.",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "09",
    title: "الصقل والتشطيب",
    english: "POLISHING & FINISHING",
    description: "تظهر تفاصيل اللون والعروق مع اختيار التشطيب المناسب لكل خامة.",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "10",
    title: "العرض والاختيار",
    english: "SHOWROOM & SELECTION",
    description: "تُعرض الألواح لتتم مقارنة الألوان والعروق والمقاسات والتخانات.",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "11",
    title: "التصميم والتصنيع",
    english: "DESIGN & FABRICATION",
    description: "تتحول الألواح إلى قطع مصممة ومجهزة لتناسب تفاصيل المشروع.",
    image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1400&q=85",
  },
  {
    number: "12",
    title: "حياة جديدة في العمارة",
    english: "A NEW LIFE IN ARCHITECTURE",
    description: "تصل الرحلة إلى نهايتها حين يصبح الحجر جزءًا من مساحة تعيش وتبقى.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
  },
];

export default function MarbleJourney() {
  return (
    <section className="marble-journey" id="marble-journey">
      <style>{`
        .marble-journey {
          position: relative;
          padding: 100px 5%;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(201,164,92,.10), transparent 48%),
            var(--page);
          color: var(--text);
        }

        .journey-heading {
          max-width: 850px;
          margin: 0 auto 65px;
          text-align: center;
        }

        .journey-heading small {
          color: var(--gold);
          font-family: 'Cinzel', serif;
          letter-spacing: 4px;
          font-size: 10px;
        }

        .journey-heading h2 {
          margin: 18px 0 12px;
          font-size: clamp(30px, 5vw, 52px);
          line-height: 1.5;
          color: var(--gold-light);
        }

        .journey-heading p {
          max-width: 650px;
          margin: auto;
          color: var(--muted);
          font-size: 14px;
          line-height: 2.1;
        }

        .journey-grid {
          max-width: 1320px;
          margin: auto;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .journey-card {
          position: relative;
          min-width: 0;
          min-height: 390px;
          overflow: hidden;
          isolation: isolate;
          background: #171512;
          border: 1px solid var(--border);
          border-radius: 3px;
          transition: border-color .3s, transform .3s;
        }

        .journey-card:hover {
          transform: translateY(-6px);
          border-color: var(--gold);
        }

        .journey-card img {
          position: absolute;
          inset: 0;
          z-index: -2;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .8s;
        }

        .journey-card:hover img {
          transform: scale(1.07);
        }

        .journey-card::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            0deg,
            rgba(0,0,0,.94) 0%,
            rgba(0,0,0,.65) 42%,
            rgba(0,0,0,.06) 100%
          );
        }

        .journey-card-content {
          position: absolute;
          inset: auto 0 0;
          padding: 25px;
          color: #fff;
        }

        .journey-number {
          display: inline-block;
          margin-bottom: 12px;
          color: #e6c989;
          font-family: 'Cinzel', serif;
          font-size: 13px;
          letter-spacing: 3px;
        }

        .journey-card-content small {
          display: block;
          margin-bottom: 8px;
          color: #d5bd89;
          font-family: 'Cinzel', serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .journey-card-content h3 {
          margin: 0 0 9px;
          color: #fff;
          font-size: 20px;
          line-height: 1.7;
        }

        .journey-card-content p {
          margin: 0;
          color: rgba(255,255,255,.78);
          font-size: 12px;
          line-height: 2;
        }

        .journey-end {
          max-width: 800px;
          margin: 65px auto 0;
          padding-top: 30px;
          border-top: 1px solid var(--border);
          text-align: center;
          color: var(--gold-light);
          font-size: 17px;
          line-height: 2;
        }

        .journey-end span {
          display: block;
          margin-top: 8px;
          color: var(--muted);
          font-family: 'Cinzel', serif;
          font-size: 10px;
          letter-spacing: 3px;
        }

        @media (max-width: 950px) {
          .journey-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .marble-journey {
            padding: 65px 16px;
          }

          .journey-heading {
            margin-bottom: 35px;
          }

          .journey-heading p {
            font-size: 12px;
          }

          .journey-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .journey-card {
            min-height: 340px;
          }

          .journey-card-content {
            padding: 21px;
          }

          .journey-card-content h3 {
            font-size: 19px;
          }

          .journey-end {
            margin-top: 40px;
            font-size: 15px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .journey-card,
          .journey-card img {
            transition: none;
          }
        }
      `}</style>

      <div className="journey-heading">
        <small>THE LIFE OF MARBLE · MADAR</small>
        <h2>من قلب الأرض... إلى قمة الفخامة</h2>
        <p>
          لكل قطعة رخام حكاية بدأت منذ ملايين السنين.
          اكتشف رحلتها من أعماق الطبيعة وحتى تصبح جزءًا من أجمل المساحات المعمارية.
        </p>
      </div>

      <div className="journey-grid">
        {stages.map((stage) => (
          <article className="journey-card" key={stage.number}>
            <img
              src={stage.image}
              alt={stage.title}
              loading="lazy"
            />
            <div className="journey-card-content">
              <span className="journey-number">{stage.number}</span>
              <small>{stage.english}</small>
              <h3>{stage.title}</h3>
              <p>{stage.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="journey-end">
        ليست مجرد قطعة حجر... إنها رحلة من الطبيعة إلى الخلود.
        <span>MADAR · EMPIRE OF STONES</span>
      </div>
    </section>
  );
}
