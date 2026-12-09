export type BirthPlace = { name: string; latitude: number; longitude: number; timeZone: string };

export type BirthProfile = {
  id: string;
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  place: BirthPlace;
  gender?: string;
};

export type LifeEvent = {
  type: 'marriage' | 'child' | 'career' | 'education' | 'health' | 'legal' | 'property' | 'relocation' | 'accident' | 'other';
  date: string;
  confidence: 'verified' | 'approximate';
  notes?: string;
};

export type AyanamsaChoice = 'lahiri' | 'kp' | 'raman' | 'vikas';

export type ChartCalculationRequest = { profile: BirthProfile; ayanamsa: AyanamsaChoice };

export type AstrologyEngine = {
  calculateChart(request: ChartCalculationRequest): Promise<unknown>;
  rectifyBirthTime(profile: BirthProfile, events: LifeEvent[]): Promise<unknown>;
  castPrashna(question: string, place: BirthPlace, instant: string): Promise<unknown>;
};
