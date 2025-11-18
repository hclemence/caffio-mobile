import { supabase } from './supabase';
import { Cafe } from '@/types';

/**
 * Fetch cafes near a given location
 */
export const fetchNearbyCafes = async (
  latitude: number,
  longitude: number,
  radiusKm: number = 5
): Promise<Cafe[]> => {
  try {
    // Using Supabase PostGIS functions for geospatial queries
    // Adjust the query based on your actual table structure
    const { data, error } = await supabase
      .from('cafes')
      .select('*')
      .not('longitude', 'is', null)
      .not('latitude', 'is', null);

    if (error) throw error;

    // Filter by distance on client side (or use PostGIS on server)
    const nearbyCafes = data?.filter((cafe) => {
      if (!cafe.latitude || !cafe.longitude) return false;
      const distance = getDistanceKm(
        latitude,
        longitude,
        cafe.latitude,
        cafe.longitude
      );
      return distance <= radiusKm;
    });

    return nearbyCafes || [];
  } catch (error) {
    console.error('Error fetching cafes:', error);
    return [];
  }
};

/**
 * Fetch all cafes
 */
export const fetchAllCafes = async (): Promise<Cafe[]> => {
  try {
    const { data, error } = await supabase
      .from('cafes')
      .select('*')
      .not('longitude', 'is', null)
      .not('latitude', 'is', null);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching all cafes:', error);
    return [];
  }
};

/**
 * Fetch a single cafe by ID
 */
export const fetchCafeById = async (id: string): Promise<Cafe | null> => {
  try {
    const { data, error } = await supabase
      .from('cafes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching cafe:', error);
    return null;
  }
};

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function getDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
