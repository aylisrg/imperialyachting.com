export interface FAQItem {
  question: string;
  answer: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

export interface Testimonial {
  name: string;
  role?: string;
  text: string;
  rating: number;
  date: string;
}

export type DestinationCategory = "destination" | "experience" | "activity";

export type TimeOfDay = "sunrise" | "morning" | "afternoon" | "sunset" | "evening" | "anytime";

export interface MapPosition {
  x: number;
  y: number;
}

export interface Destination {
  /** False for items that exist only as map/catalog cards: /destinations/<slug> is not built for them (IY-2999). */
  hasPage?: boolean;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  sailingTime: string;
  bestFor: string[];
  image: string;
  coverImage: string;
  galleryImages: string[];
  highlights: string[];
  category: DestinationCategory;
  duration: string;
  priceFrom: number | null;
  latitude: number | null;
  longitude: number | null;
  mapLabel: string;
  videoUrl: string;
  featured: boolean;
  whatIncluded: string[];
  itinerary: string[];
  mapPosition?: MapPosition;
  distanceNM?: number;
  cruisingTimeMinutes?: number;
  recommendedStartTime?: string;
  timeOfDay?: TimeOfDay[];
  specialLabel?: string;
  statistic?: string;
  startTime?: string;
  area?: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  icon: string;
  href: string;
  externalUrl?: string;
}
