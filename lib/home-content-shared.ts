import { HOME_SEO_HTML } from "@/content/home-seo";
import { SITE } from "@/lib/constants";

export type HomeWhyItem = {
  icon: "building" | "shield" | "credit" | "headset";
  title: string;
  text: string;
};

export type HomeStepItem = {
  num: string;
  title: string;
  text: string;
  badge: string;
  icon: "clipboard" | "file" | "car" | "landmark";
  highlighted?: boolean;
};

export type HomeFaqItem = {
  question: string;
  answer: string;
};

export type HomeContent = {
  hero: {
    eyebrow: string;
    titleBefore: string;
    titleHighlight: string;
    subtitle: string;
    ratingValue: string;
    ratingLabel: string;
    pilgrimsValue: string;
    pilgrimsLabel: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    imageMobile: string;
    imageDesktop: string;
    imageAltMobile: string;
    imageAltDesktop: string;
  };
  featured: {
    eyebrow: string;
    title: string;
    description: string;
  };
  whyUs: {
    eyebrow: string;
    title: string;
    description: string;
    items: HomeWhyItem[];
  };
  steps: {
    eyebrow: string;
    title: string;
    description: string;
    items: HomeStepItem[];
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    items: HomeFaqItem[];
  };
  seoHtml: string;
  metaTitle: string;
  metaDescription: string;
};

export const DEFAULT_HOME_CONTENT: HomeContent = {
  hero: {
    eyebrow: SITE.name,
    titleBefore: "Your Sacred Journey,",
    titleHighlight: "Handled With Royal Care.",
    subtitle:
      "All-inclusive UK Umrah packages from £745pp — flights, walking-distance Haram hotels, visas & private transfers.",
    ratingValue: `${SITE.trustpilotRating}/5`,
    ratingLabel: "Trustpilot review",
    pilgrimsValue: SITE.pilgrimsGuided,
    pilgrimsLabel: "British Pilgrims Guided",
    primaryCtaLabel: "Explore Packages",
    primaryCtaHref: "/umrah-packages",
    secondaryCtaLabel: "Watch Reviews",
    secondaryCtaHref: "#video-reviews",
    imageMobile: "/images/hero-mobile.jpg",
    imageDesktop: "/images/hero-desktop.jpg",
    imageAltMobile: "The Holy Kaaba in Makkah",
    imageAltDesktop: "Al-Masjid an-Nabawi in Madinah",
  },
  featured: {
    eyebrow: "Handcrafted Itineraries",
    title: "Featured Umrah Packages 2027",
    description:
      "Every Package includes return UK flights, handpicked hotels, full Saudi Umrah visa handling, and private ground transport",
  },
  whyUs: {
    eyebrow: "The Haram Travel Difference",
    title: "Why UK Pilgrims Choose Us",
    description:
      "We don't just sell packages — we guide your divine journey with honesty, transparency, and care from doorstep to Haram.",
    items: [
      {
        icon: "building",
        title: "Walking Distance Hotels",
        text: "No exhausting shuttle bus journeys. Our selected hotels are footsteps from the courtyard, ideal for elders, families, and young children.",
      },
      {
        icon: "shield",
        title: "100% ATOL Protected",
        text: "Every penny of your money is protected under UK law. Book with complete peace of mind knowing your pilgrimage is safe and insured.",
      },
      {
        icon: "credit",
        title: "Flexible 0% Installments",
        text: "Secure today's low price with just a £99 deposit per person, then spread the remaining balance comfortably before your departure date.",
      },
      {
        icon: "headset",
        title: "24/7 Ground Support",
        text: "Our dedicated UK and Saudi team members meet you at Jeddah/Madinah airports and remain reachable around the clock for any assistance.",
      },
    ],
  },
  steps: {
    eyebrow: "The Sacred Road to Makkah",
    title: "From London Doorstep to the Mataf in 4 Steps",
    description:
      "A clear, guided process so you can focus on worship while we handle every detail.",
    items: [
      {
        num: "01",
        title: "Bespoke Itinerary & GDS Flight Match",
        text: "Tailored dates, family configurations, and confirmed seats via live GDS airline systems.",
        badge: "Response within 15 mins",
        icon: "clipboard",
      },
      {
        num: "02",
        title: "Saudi Visa & 40-Page Travel Pack",
        text: "Official Ministry of Hajj & Umrah visas processed within 24–48 hours, plus medical cover and dua booklet.",
        badge: "100% Guaranteed MoFA Approval",
        icon: "file",
      },
      {
        num: "03",
        title: "VIP Terminal Greeting & Private GMC",
        text: "Touchdown in Jeddah or Madinah with private chauffeur, chilled Zamzam, and high-speed 5G SIMs.",
        badge: "Chilled Private AC Transfers",
        icon: "car",
      },
      {
        num: "04",
        title: "Haram Footsteps & Guided Ziyarat",
        text: "Handpicked courtyard hotels with 24/7 UK & Saudi support throughout your sacred stay.",
        badge: "24/7 UK & Saudi Care",
        icon: "landmark",
        highlighted: true,
      },
    ],
  },
  faq: {
    eyebrow: "Got Questions?",
    title: "Frequently Asked Questions",
    description: "Clear answers to the most common queries from UK pilgrims.",
    items: [
      {
        question: "What is included in every Haram Travel Umrah package?",
        answer:
          "Return flights from major UK airports (London, Manchester, Birmingham), hotel accommodation in Makkah and Madinah, Saudi Umrah visa processing, airport and intercity transfers, and 24/7 UK & Saudi support.",
      },
      {
        question: "How does the £99 deposit and installment plan work?",
        answer:
          "Lock your preferred dates and hotel category with a £99 per person deposit. Spread the remaining balance with 0% interest monthly installments until two weeks before departure.",
      },
      {
        question: "How quickly is the Saudi Umrah visa issued?",
        answer:
          "Once complete passenger documents are received, visas are typically processed within 24–48 hours through the official Ministry of Hajj & Umrah channels.",
      },
      {
        question: "Can you accommodate elderly pilgrims or wheelchair requests?",
        answer:
          "Yes. We prioritise walking-distance courtyard hotels and can arrange wheelchair assistance, private transfers, and ground support tailored for elderly or mobility-needs pilgrims.",
      },
    ],
  },
  seoHtml: HOME_SEO_HTML,
  metaTitle: "Cheap Umrah Packages UK 2027 | Affordable Umrah Packages from UK",
  metaDescription:
    "Find cheap Umrah Packages and Cheap Umrah Packages UK 2027. Book your Affordable Umrah Package UK and Affordable Umrah Packages from UK for a budget-friendly pilgrimage.",
};
