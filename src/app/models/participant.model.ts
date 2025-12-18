// Assessment-detail in backend expects this structure
export interface Participant {
  userName: string;
  email?: string;
  contact?: string;
  profession?: string;
  company?: string;
  score: number;
  totalScore: number;
}
