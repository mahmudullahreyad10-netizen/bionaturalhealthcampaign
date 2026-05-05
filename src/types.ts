import { Timestamp } from 'firebase/firestore';

export interface Child {
  id?: string;
  name: string;
  guardianName?: string;
  mobileNumber: string;
  age?: number;
  gender: 'Male' | 'Female' | 'Other';
  registrationDate: Timestamp;
  status: 'Active' | 'Follow-up' | 'Archived';
  uniqueId: string;
  ownerId?: string;
}

export interface HealthRecord {
  id?: string;
  visitDate: Timestamp;
  height: number;
  weight: number;
  nutritionStatus: 'Normal' | 'Underweight' | 'Overweight';
  concerns: string[];
  recommendations: string;
  nextVisitDate: Timestamp;
}
