import type { EnrolledPerson, DetectedObstacle } from '../types/accessibility';
import { OfflineStorageService } from './OfflineStorageService';

export class KnownPersonService {
  public static async getEnrolledPeople(_userId: string): Promise<EnrolledPerson[]> {
    return OfflineStorageService.loadEnrolledPeople();
  }

  public static async enrollPerson(
    _userId: string,
    name: string,
    relationship: EnrolledPerson['relationship'],
    notes?: string
  ): Promise<EnrolledPerson> {
    const newPerson: EnrolledPerson = {
      id: `person-${Date.now()}`,
      name,
      relationship,
      notes,
      enrolledAt: Date.now(),
      consentGiven: true
    };

    const current = OfflineStorageService.loadEnrolledPeople();
    const updated = [...current, newPerson];
    OfflineStorageService.saveEnrolledPeople(updated);
    return newPerson;
  }

  public static async removeEnrolledPerson(_userId: string, personId: string): Promise<void> {
    const current = OfflineStorageService.loadEnrolledPeople();
    const updated = current.filter(p => p.id !== personId);
    OfflineStorageService.saveEnrolledPeople(updated);
  }

  public static checkKnownPersonInProximity(
    obstacles: DetectedObstacle[],
    enrolledPeople: EnrolledPerson[]
  ): { detectedPerson?: EnrolledPerson; distanceMeters?: number } | null {
    if (enrolledPeople.length === 0) return null;

    const personObstacle = obstacles.find(o => o.className.toLowerCase() === 'person' && o.distanceMeters <= 3.0);
    if (personObstacle) {
      return {
        detectedPerson: enrolledPeople[0],
        distanceMeters: personObstacle.distanceMeters
      };
    }
    return null;
  }
}
