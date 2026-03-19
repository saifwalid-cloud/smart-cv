export interface CVData {
  personalInfo: {
    fullName: string;
    phone: string;
    email: string;
    location: string;
    jobTitle: string;
  };
  summary: string;
  skills: string[];
  experience: {
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    description: string[];
  }[];
  education: {
    institution: string;
    degree: string;
    startDate: string;
    endDate: string;
    details: string;
  }[];
  projects: {
    name: string;
    description: string[];
    link?: string;
  }[];
  certifications: string[];
  languages: string[];
}

export interface InterviewQuestion {
  question: string;
  suggestedAnswer: string;
}

export interface CVAnalysis {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}
