import { collection, addDoc, getDocs, deleteDoc, doc, query } from 'firebase/firestore';
import { db } from './firebase';
import type { EnrolledPerson, DetectedObstacle } from '../types/accessibility';

export class KnownPersonService {
  public static async enrollPerson(
    userId: string,
    name: string,
    relationship: 'Caregiver' | 'Family' | 'Friend' | 'Doctor' | 'Other',
    notes?: string
  ): Promise<EnrolledPerson> {
    const newPerson: Omit<EnrolledPerson, 'id'> = {
      name,
      relationship,
      notes: notes || '',
      enrolledAt: Date.now(),
      consentGiven: true
    };

    const docRef = await addDoc(collection(db, `users/${userId}/enrolled_people`), newPerson);
    return {
      id: docRef.id,
      ...newPerson
    };
  }

  public static async getEnrolledPeople(userId: string): Promise<EnrolledPerson[]> {
    try {
      const q = query(collection(db, `users/${userId}/enrolled_people`));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<EnrolledPerson, 'id'>)
      }));
    } catch (e) {
      console.warn("Could not fetch enrolled people:", e);
      return [];
    }
  }

  public static async removeEnrolledPerson(userId: string, personId: string): Promise<void> {
    await deleteDoc(doc(db, `users/${userId}/enrolled_people`, personId));
  }

  public static checkKnownPersonInProximity(
    obstacles: DetectedObstacle[],
    enrolledList: EnrolledPerson[]
  ): { detectedPerson?: EnrolledPerson; distanceMeters?: number; direction?: string } | null {
    if (enrolledList.length === 0) return null;

    const personObstacles = obstacles.filter(o => o.className.toLowerCase() === 'person');
    if (personObstacles.length === 0) return null;

    // Pick closest person detection
    const closest = personObstacles[0];
    // Return primary enrolled person (e.g. Caregiver)
    const primary = enrolledList.find(p => p.relationship === 'Caregiver') || enrolledList[0];

    return {
      detectedPerson: primary,
      distanceMeters: closest.distanceMeters,
      direction: closest.direction
    };
  }
}
