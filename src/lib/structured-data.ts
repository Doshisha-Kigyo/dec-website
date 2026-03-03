const SITE_URL = "https://dec-web.vercel.app";
const SITE_NAME = "同志社起業部";

export function organizationSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: "DEC - Doshisha Entrepreneurship Club",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    description:
      "同志社大学の起業サークル。ビジネスプランの策定、ピッチ大会、起業家との交流を通じて、次世代の起業家を育成します。",
    foundingDate: "2020",
    address: {
      "@type": "PostalAddress",
      addressLocality: "京都市",
      addressRegion: "京都府",
      addressCountry: "JP",
    },
  };
}

export function articleSchema(article: {
  title: string;
  excerpt: string;
  coverImage?: string;
  authorName: string;
  publishedAt: string;
  updatedAt: string;
  slug: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: article.coverImage ? `${SITE_URL}${article.coverImage}` : undefined,
    author: {
      "@type": "Person",
      name: article.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/logo.png`,
      },
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${article.slug}`,
    },
  };
}

export function eventSchema(event: {
  title: string;
  description: string;
  eventDate: string;
  eventEndDate?: string;
  location: string;
  locationUrl?: string;
  coverImage?: string;
  slug: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.eventDate,
    endDate: event.eventEndDate ?? event.eventDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: event.location,
      ...(event.locationUrl ? { url: event.locationUrl } : {}),
    },
    image: event.coverImage ? `${SITE_URL}${event.coverImage}` : undefined,
    organizer: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    url: `${SITE_URL}/events/${event.slug}`,
  };
}

export function faqPageSchema(
  faqs: Array<{ question: string; answer: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function breadcrumbSchema(
  items: Array<{ name: string; url: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function websiteSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "DEC",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}
