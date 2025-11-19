export interface AddressType {
  address1: string;
  address2: string;
  formattedAddress: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  lat: number;
  lng: number;
}

export type BadgeKey = string; // Define specific badge types as needed

export type Cafe = {
  uuid: string;
  mapbox_id: string;

  // Key descriptive fields
  name: string;
  full_address: string | null;
  latitude: number | null;
  longitude: number | null;

  // Mapbox cache (JSONB) - required
  mapbox_data: any; // Use 'any' for now, or define PointTargetFeature type

  // Custom / curated fields
  description: string | null;
  website_url: string | null;
  instagram_url: string | null;
  hero_image_url: string | null;
  // Store gallery as an array of image URLs. Use `null` when absent.
  gallery_images: string[] | null;
  approved: boolean | null;

  badges: BadgeKey[] | null;

  // Metadata
  created_at: string | null;
  updated_at: string | null;
};
