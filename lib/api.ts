import { Cafe } from '@/types/types';
import { supabase } from '@/utils/supabase';

/**
 * Fetch cafes near a given location
 */
export const fetchNearbyCafes = async (
): Promise<Cafe[]> => {
  try {
    // Fetch all cafes from Supabase
    // Adjust the table name and columns based on your actual schema
    const { data, error } = await supabase
      .from('cafes')
      .select('*');

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    if (!data) return [];
    console.log(`Fetched ${data.length} cafes from Supabase`);

    return data;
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

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching all cafes:', error);
    return [];
  }
};

/**
 * Fetch a single cafe by UUID
 */
export const fetchCafeById = async (uuid: string): Promise<Cafe | null> => {
  try {
    const { data, error } = await supabase
      .from('cafes')
      .select('*')
      .eq('uuid', uuid)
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
