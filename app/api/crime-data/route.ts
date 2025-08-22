import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { parseNYPDCSV } from '@/lib/crime-utils'

export async function GET(request: NextRequest) {
  try {
    // Path to the NYPD CSV file
    const csvPath = path.join(process.cwd(), 'Crime_dataset', 'NYPD.csv')
    
    // Read the CSV file
    const csvContent = await fs.readFile(csvPath, 'utf-8')
    
    // Parse the CSV data
    const crimeData = parseNYPDCSV(csvContent)
    
    console.log(`Loaded ${crimeData.length} crime records`)
    
    // Return the parsed data
    return NextResponse.json(crimeData)
  } catch (error) {
    console.error('Error loading NYPD data:', error)
    
    // Return error response
    return NextResponse.json(
      { error: 'Failed to load crime data', details: error.message },
      { status: 500 }
    )
  }
}

