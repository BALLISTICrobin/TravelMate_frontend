import { CrimeData, CrimeFilter, CrimeStats } from './types';

// Try to parse crime date from various formats; return undefined if invalid
function parseCrimeDate(value: string | undefined): Date | undefined {
  if (!value) return undefined
  // Common formats: YYYY-MM-DD, MM/DD/YYYY, YYYY-MM-DDTHH:mm:ss
  const direct = new Date(value)
  if (!isNaN(direct.getTime())) return direct
  // Try MM/DD/YYYY
  const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/)
  if (m) {
    const mm = parseInt(m[1], 10)
    const dd = parseInt(m[2], 10)
    let yyyy = parseInt(m[3], 10)
    if (yyyy < 100) yyyy += 2000
    const d = new Date(yyyy, mm - 1, dd)
    if (!isNaN(d.getTime())) return d
  }
  return undefined
}

// Function to load and parse NYPD CSV data
export async function loadNYPDData(): Promise<CrimeData[]> {
  try {
    console.log('Loading NYPD data from API...')
    const response = await fetch('/api/crime-data')
    
    if (response.ok) {
      const data = await response.json()
      console.log(`Successfully loaded ${data.length} crime records from API`)
      return data
    } else {
      console.error('API response not OK:', response.status, response.statusText)
      throw new Error(`API returned ${response.status}`)
    }
  } catch (error) {
    console.warn('Could not load NYPD data from API, using sample data:', error)
    console.log('Using sample data instead')
    return sampleCrimeData.slice(0, 1000) // Use first 1000 sample records
  }
}

// Function to parse CSV data (for when you implement the actual CSV loading)
export function parseNYPDCSV(csvText: string): CrimeData[] {
  const lines = csvText.split('\n')
  const headers = lines[0].split(',')
  const data: CrimeData[] = []
  
  console.log('CSV Headers:', headers)
  console.log('Total lines:', lines.length)
  
  // Parse first 20000 records, skip header
  const maxRecords = Math.min(20000, lines.length - 1)
  
  for (let i = 1; i <= maxRecords; i++) {
    if (!lines[i] || lines[i].trim() === '') continue
    
    // Handle CSV with quoted fields properly
    const values = parseCSVLine(lines[i])
    if (values.length < 17) continue // Need at least 17 columns for coordinates
    
    try {
      const crime: CrimeData = {
        ARREST_KEY: values[0] || 'Unknown',
        ARREST_DATE: values[1] || 'Unknown',
        PD_CD: values[2] || 'Unknown',
        PD_DESC: values[3] || 'Unknown',
        KY_CD: values[4] || 'Unknown',
        OFNS_DESC: values[5] || 'Unknown',
        LAW_CODE: values[6] || 'Unknown',
        LAW_CAT_CD: values[7] || 'Unknown',
        ARREST_BORO: values[8] || 'Unknown',
        ARREST_PRECINCT: values[9] || 'Unknown',
        JURISDICTION_CODE: values[10] || 'Unknown',
        AGE_GROUP: values[11] || 'Unknown',
        PERP_SEX: values[12] || 'Unknown',
        PERP_RACE: values[13] || 'Unknown',
        X_COORD_CD: values[14] || '0',
        Y_COORD_CD: values[15] || '0',
        Latitude: parseFloat(values[16]) || 0,
        Longitude: parseFloat(values[17]) || 0,
        "New Georeferenced Column": values[18] || 'Unknown'
      }
      
      // Only add records with valid coordinates
      if (crime.Latitude !== 0 && crime.Longitude !== 0 && 
          crime.Latitude >= -90 && crime.Latitude <= 90 &&
          crime.Longitude >= -180 && crime.Longitude <= 180) {
        data.push(crime)
      }
    } catch (error) {
      console.warn(`Error parsing line ${i}:`, error)
      continue
    }
  }
  
  console.log(`Parsed ${data.length} valid crime records with coordinates`)
  return data
}

// Helper function to parse CSV lines with quoted fields
function parseCSVLine(line: string): string[] {
  const result = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  
  result.push(current.trim())
  return result
}

// Sample crime data for demo purposes (subset of actual data)
export const sampleCrimeData: CrimeData[] = [
  {
    ARREST_KEY: "299458003",
    ARREST_DATE: "01/14/2025",
    PD_CD: "397",
    PD_DESC: "ROBBERY, OPEN AREA UNCLASSIFIED",
    KY_CD: "105",
    OFNS_DESC: "ROBBERY",
    LAW_CODE: "PL 1601502",
    LAW_CAT_CD: "F",
    ARREST_BORO: "B",
    ARREST_PRECINCT: "48",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "65+",
    PERP_SEX: "M",
    PERP_RACE: "BLACK",
    X_COORD_CD: "1013973",
    Y_COORD_CD: "247558",
    Latitude: 40.846125,
    Longitude: -73.892571,
    "New Georeferenced Column": "POINT (-73.892571 40.846125)"
  },
  {
    ARREST_KEY: "298855625",
    ARREST_DATE: "01/03/2025",
    PD_CD: "847",
    PD_DESC: "NY STATE LAWS, UNCLASSIFIED FEL",
    KY_CD: "125",
    OFNS_DESC: "OTHER STATE LAWS",
    LAW_CODE: "VTL05110FE",
    LAW_CAT_CD: "F",
    ARREST_BORO: "M",
    ARREST_PRECINCT: "23",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "25-44",
    PERP_SEX: "M",
    PERP_RACE: "WHITE",
    X_COORD_CD: "998940",
    Y_COORD_CD: "228642",
    Latitude: 40.7942332888564,
    Longitude: -73.9469462259034,
    "New Georeferenced Column": "POINT (-73.94694622590342 40.794233288856425)"
  },
  // Add more sample data points for demo
  {
    ARREST_KEY: "298855626",
    ARREST_DATE: "01/02/2025",
    PD_CD: "344",
    PD_DESC: "ASSAULT 3 & RELATED OFFENSES",
    KY_CD: "105",
    OFNS_DESC: "ASSAULT 3 & RELATED OFFENSES",
    LAW_CODE: "PL 1200001",
    LAW_CAT_CD: "M",
    ARREST_BORO: "Q",
    ARREST_PRECINCT: "115",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "18-24",
    PERP_SEX: "F",
    PERP_RACE: "WHITE HISPANIC",
    X_COORD_CD: "1025000",
    Y_COORD_CD: "200000",
    Latitude: 40.7500,
    Longitude: -73.8500,
    "New Georeferenced Column": "POINT (-73.8500 40.7500)"
  },
  {
    ARREST_KEY: "298855627",
    ARREST_DATE: "01/01/2025",
    PD_CD: "341",
    PD_DESC: "THEFT OF SERVICES",
    KY_CD: "105",
    OFNS_DESC: "THEFT OF SERVICES",
    LAW_CODE: "PL 1651500",
    LAW_CAT_CD: "M",
    ARREST_BORO: "M",
    ARREST_PRECINCT: "10",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "25-44",
    PERP_SEX: "M",
    PERP_RACE: "BLACK",
    X_COORD_CD: "983000",
    Y_COORD_CD: "210000",
    Latitude: 40.7580,
    Longitude: -73.9855,
    "New Georeferenced Column": "POINT (-73.9855 40.7580)"
  },
  {
    ARREST_KEY: "298855628",
    ARREST_DATE: "12/31/2024",
    PD_CD: "109",
    PD_DESC: "BURGLARY",
    KY_CD: "105",
    OFNS_DESC: "BURGLARY",
    LAW_CODE: "PL 1402000",
    LAW_CAT_CD: "F",
    ARREST_BORO: "B",
    ARREST_PRECINCT: "84",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "45-64",
    PERP_SEX: "M",
    PERP_RACE: "WHITE",
    X_COORD_CD: "1000000",
    Y_COORD_CD: "180000",
    Latitude: 40.7829,
    Longitude: -73.9654,
    "New Georeferenced Column": "POINT (-73.9654 40.7829)"
  },
  {
    ARREST_KEY: "298855629",
    ARREST_DATE: "12/30/2024",
    PD_CD: "235",
    PD_DESC: "DRUGS",
    KY_CD: "105",
    OFNS_DESC: "CRIMINAL POSSESSION OF CONTROLLED SUBSTANCE",
    LAW_CODE: "PL 2200300",
    LAW_CAT_CD: "F",
    ARREST_BORO: "K",
    ARREST_PRECINCT: "52",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "18-24",
    PERP_SEX: "M",
    PERP_RACE: "BLACK",
    X_COORD_CD: "1030000",
    Y_COORD_CD: "250000",
    Latitude: 40.7061,
    Longitude: -73.9969,
    "New Georeferenced Column": "POINT (-73.9969 40.7061)"
  },
  {
    ARREST_KEY: "298855630",
    ARREST_DATE: "12/29/2024",
    PD_CD: "397",
    PD_DESC: "ROBBERY, OPEN AREA UNCLASSIFIED",
    KY_CD: "105",
    OFNS_DESC: "ROBBERY",
    LAW_CODE: "PL 1601502",
    LAW_CAT_CD: "F",
    ARREST_BORO: "S",
    ARREST_PRECINCT: "120",
    JURISDICTION_CODE: "0",
    AGE_GROUP: "25-44",
    PERP_SEX: "F",
    PERP_RACE: "WHITE HISPANIC",
    X_COORD_CD: "950000",
    Y_COORD_CD: "150000",
    Latitude: 40.6892,
    Longitude: -74.0445,
    "New Georeferenced Column": "POINT (-74.0445 40.6892)"
  }
];

// Borough mapping
export const BOROUGH_MAP: Record<string, string> = {
  'B': 'Brooklyn',
  'M': 'Manhattan',
  'Q': 'Queens',
  'K': 'Bronx',
  'S': 'Staten Island'
};

// Crime type categories
export const CRIME_CATEGORIES = [
  'ROBBERY',
  'ASSAULT',
  'THEFT',
  'BURGLARY',
  'DRUGS',
  'OTHER STATE LAWS',
  'CRIMINAL POSSESSION OF CONTROLLED SUBSTANCE'
];

// Age groups
export const AGE_GROUPS = [
  '<18',
  '18-24',
  '25-44',
  '45-64',
  '65+'
];

// Time periods
export const TIME_PERIODS = [
  'Last 24 hours',
  'Last 7 days',
  'Last 30 days',
  'Last 3 months',
  'Last 6 months',
  'Last year'
];

// Filter crime data based on criteria
export function filterCrimeData(data: CrimeData[], filters: CrimeFilter): CrimeData[] {
  return data.filter(crime => {
    // Filter by crime type
    if (filters.crimeType && !crime.OFNS_DESC.toLowerCase().includes(filters.crimeType.toLowerCase())) {
      return false;
    }

  // Note: borough and ageGroup filtering removed from UI; ignore if present

    // Filter by time period
    if (filters.timePeriod) {
  // Robust date parsing: CSV may be in MM/DD/YYYY or ISO
  const crimeDate = parseCrimeDate(crime.ARREST_DATE)
      const now = new Date();
      let cutoffDate = new Date();

      switch (filters.timePeriod) {
        case 'Last 24 hours':
          cutoffDate.setDate(now.getDate() - 1);
          break;
        case 'Last 7 days':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'Last 30 days':
          cutoffDate.setDate(now.getDate() - 30);
          break;
        case 'Last 3 months':
          cutoffDate.setMonth(now.getMonth() - 3);
          break;
        case 'Last 6 months':
          cutoffDate.setMonth(now.getMonth() - 6);
          break;
        case 'Last year':
          cutoffDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      // If date couldn't be parsed, keep the record rather than dropping it
      if (!crimeDate) {
        return true
      }
      if (crimeDate < cutoffDate) {
        return false;
      }
    }

    // Filter by custom date range
    if (filters.startDate && filters.endDate) {
      const crimeDate = parseCrimeDate(crime.ARREST_DATE)
      const startDate = filters.startDate ? new Date(filters.startDate) : undefined
      const endDate = filters.endDate ? new Date(filters.endDate) : undefined
      
      if (!crimeDate || !startDate || !endDate) {
        return true
      }
      if (crimeDate < startDate || crimeDate > endDate) {
        return false;
      }
    }

    return true;
  });
}

// Calculate crime statistics
export function calculateCrimeStats(data: CrimeData[]): CrimeStats {
  const totalIncidents = data.length;

  // Top crime types
  const crimeTypeCounts: Record<string, number> = {};
  data.forEach(crime => {
    const crimeType = crime.OFNS_DESC;
    crimeTypeCounts[crimeType] = (crimeTypeCounts[crimeType] || 0) + 1;
  });

  const topCrimeTypes = Object.entries(crimeTypeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Borough breakdown
  const boroughCounts: Record<string, number> = {};
  data.forEach(crime => {
    const borough = BOROUGH_MAP[crime.ARREST_BORO] || crime.ARREST_BORO;
    boroughCounts[borough] = (boroughCounts[borough] || 0) + 1;
  });

  const boroughBreakdown = Object.entries(boroughCounts)
    .map(([borough, count]) => ({ borough, count }))
    .sort((a, b) => b.count - a.count);

  // Time trend (last 7 days)
  const timeTrend: Array<{ date: string; count: number }> = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const count = data.filter(crime => {
      const crimeDate = new Date(crime.ARREST_DATE);
      return crimeDate.toDateString() === date.toDateString();
    }).length;

    timeTrend.push({ date: dateStr, count });
  }

  return {
    totalIncidents,
    topCrimeTypes,
    boroughBreakdown,
    timeTrend
  };
}

// Convert crime data to heatmap format
export function convertToHeatmapData(data: CrimeData[]) {
  console.log(`Converting ${data.length} crime records to heatmap data`)
  
  const validData = data
    .filter(crime => {
      // Filter out missing
      if (!crime || crime.Latitude === 0 || crime.Longitude === 0) return false
      // NYC-ish bounds but slightly wider in case of rounding
      const inBounds = crime.Latitude >= 40.3 && crime.Latitude <= 41.1 &&
                       crime.Longitude >= -74.6 && crime.Longitude <= -73.5
      const hasValidCoords = inBounds
      
      if (!hasValidCoords) {
        console.log(`Filtered out invalid coordinates: ${crime.Latitude}, ${crime.Longitude}`)
      }
      
      return hasValidCoords
    })
    .map(crime => ({
      lat: crime.Latitude,
      lng: crime.Longitude,
      weight: 1, // All crimes have equal weight for now
      type: crime.OFNS_DESC || 'Unknown',
      date: crime.ARREST_DATE || 'Unknown',
      borough: crime.ARREST_BORO || 'Unknown'
    }));
  
  console.log(`Converted ${validData.length} valid records for heatmap`)
  return validData;
}

// Compute min/max ARREST_DATE across dataset and provide a human-readable label
export function getDataDateRange(data: CrimeData[]): { min?: Date; max?: Date; label: string } {
  let min: Date | undefined
  let max: Date | undefined
  for (const item of data) {
    const d = parseCrimeDate(item?.ARREST_DATE)
    if (!d) continue
    if (!min || d < min) min = d
    if (!max || d > max) max = d
  }
  if (!min || !max) return { label: 'Unknown' }
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  return { min, max, label: `${fmt(min)} – ${fmt(max)}` }
}
