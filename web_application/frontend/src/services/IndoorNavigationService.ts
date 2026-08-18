import type { IndoorLandmark } from '../types/accessibility';

// Built-in public venue indoor landmark database (Hospitals, Universities, Airports, Railway Stations, Malls)
const DEFAULT_INDOOR_LANDMARKS: IndoorLandmark[] = [
  {
    id: "hosp-01",
    code: "HOSP-ENTRANCE",
    name: "Main Hospital Entrance & Reception",
    building: "City Care Hospital",
    floor: "Ground Floor",
    category: "entrance",
    description: "Main lobby with reception desk 5 meters directly ahead.",
    directionsToAdjacent: [
      { destination: "Pharmacy", instructions: "Turn right and walk 12 meters straight." },
      { destination: "Emergency Ward", instructions: "Turn left, proceed 15 meters through double doors." },
      { destination: "Elevators", instructions: "Walk 20 meters straight past the reception desk." }
    ]
  },
  {
    id: "hosp-02",
    code: "HOSP-PHARMACY",
    name: "Outpatient Pharmacy Counter",
    building: "City Care Hospital",
    floor: "Ground Floor",
    category: "pharmacy",
    description: "Pharmacy dispensing counter. Queue line is to your left.",
    directionsToAdjacent: [
      { destination: "Main Entrance", instructions: "Turn around and walk 12 meters straight." },
      { destination: "Doctor Consultation Rooms", instructions: "Turn left and walk 10 meters." }
    ]
  },
  {
    id: "air-01",
    code: "AIRPORT-GATE-12",
    name: "Departure Gate 12",
    building: "International Terminal",
    floor: "Level 2",
    category: "gate",
    description: "Boarding Gate 12 with seating area on right and boarding counter ahead.",
    directionsToAdjacent: [
      { destination: "Restrooms", instructions: "Walk 15 meters back along the concourse on the left." },
      { destination: "Food Court", instructions: "Walk 40 meters straight ahead toward Gate 15." }
    ]
  },
  {
    id: "rail-01",
    code: "STATION-PLAT-1",
    name: "Platform 1 - Main Concourse Entrance",
    building: "Central Railway Station",
    floor: "Ground Level",
    category: "platform",
    description: "Platform 1 track is on your right. Waiting room on left.",
    directionsToAdjacent: [
      { destination: "Foot Overbridge (To Platforms 2-5)", instructions: "Walk straight 30 meters to the stairs/elevator on left." },
      { destination: "Ticket Booking Office", instructions: "Turn around and walk 25 meters towards exit." }
    ]
  }
];

export class IndoorNavigationService {
  public static lookupLandmark(codeOrRawText: string): IndoorLandmark | null {
    const clean = codeOrRawText.trim().toUpperCase();
    
    // Exact code match
    const exact = DEFAULT_INDOOR_LANDMARKS.find(l => l.code === clean || l.id.toUpperCase() === clean);
    if (exact) return exact;

    // Fuzzy keyword search
    const matched = DEFAULT_INDOOR_LANDMARKS.find(l => 
      clean.includes(l.code) || 
      clean.includes(l.name.toUpperCase()) || 
      clean.includes(l.category.toUpperCase())
    );

    return matched || null;
  }

  public static getAllLandmarks(): IndoorLandmark[] {
    return DEFAULT_INDOOR_LANDMARKS;
  }

  public static getDirections(fromCode: string, toDestination: string): string | null {
    const landmark = this.lookupLandmark(fromCode);
    if (!landmark || !landmark.directionsToAdjacent) return null;

    const toNorm = toDestination.toLowerCase();
    const step = landmark.directionsToAdjacent.find(d => 
      d.destination.toLowerCase().includes(toNorm) || toNorm.includes(d.destination.toLowerCase())
    );

    return step ? step.instructions : null;
  }
}
