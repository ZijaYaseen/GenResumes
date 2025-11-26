// data/index.ts
export type ExperienceOption = 'none' | '<3' | '3-5' | '5-10' | '10+';
export type StudentOption = 'yes' | 'no';
export type EducationOption =
  | 'highschool'
  | 'vocational'
  | 'related'
  | 'certs'
  | 'associates'
  | 'bachelors'
  | 'masters'
  | 'doctoral'
  | 'prefer_not';

export interface OnboardAnswers {
  experience: ExperienceOption;
  student: StudentOption;
  education: EducationOption;
  updatedAt?: string;
}
