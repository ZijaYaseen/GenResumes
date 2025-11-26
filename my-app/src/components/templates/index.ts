import Template01 from "./Template01";
import Template02 from "./Template02";

type TemplateItem = {
  id: string;
  title: string;
  img: string;
  hasPhoto: boolean;
  columns: 1 | 2;
  recommended?: boolean;
};

export const ALL_TEMPLATES: TemplateItem[] = [
  { id: 't1', title: 'Clean', img: '/templates/zija-resume-1.svg', hasPhoto: false, columns: 2, recommended: true },
  { id: 't2', title: 'Bold', img: '/templates/zija-resume-2.svg', hasPhoto: false, columns: 2, recommended: true },
  { id: 't3', title: 'Classic Minimal', img: '/templates/zija-resume-3.svg', hasPhoto: false, columns: 2 },
  { id: 't4', title: 'Professional', img: '/templates/zija-resume-4.svg', hasPhoto: false, columns: 2 },
  { id: 't5', title: 'Modern Clean', img: '/templates/zija-resume-5.svg', hasPhoto: false, columns: 1 },
  { id: 't6', title: 'Creative Slate', img: '/resume-2.png', hasPhoto: true, columns: 2, recommended: true },
  { id: 't7', title: 'Corporate Grey', img: '/resume-3.png', hasPhoto: false, columns: 1 },
  { id: 't8', title: 'Bright Accent', img: '/resume-4.png', hasPhoto: true, columns: 1 },
  { id: 't9', title: 'Two Column Pro', img: '/resume-1.png', hasPhoto: false, columns: 2 },
  { id: 't10', title: 'ATS Friendly', img: '/resume-2.png', hasPhoto: false, columns: 1, recommended: true },
  { id: 't11', title: 'Elegant Serif', img: '/resume-3.png', hasPhoto: true, columns: 1 },
  { id: 't12', title: 'Bold Header', img: '/resume-4.png', hasPhoto: false, columns: 2 },
  { id: 't13', title: 'Purple Focus', img: '/resume-1.png', hasPhoto: true, columns: 1, recommended: true },
  { id: 't14', title: 'Simple Two', img: '/resume-2.png', hasPhoto: false, columns: 2 },
  { id: 't15', title: 'Academic', img: '/resume-3.png', hasPhoto: false, columns: 1 },
  { id: 't16', title: 'Designer', img: '/resume-4.png', hasPhoto: true, columns: 2 },
  { id: 't17', title: 'Functional', img: '/resume-1.png', hasPhoto: false, columns: 1 },
  { id: 't18', title: 'Compact', img: '/resume-2.png', hasPhoto: true, columns: 1 },
  { id: 't19', title: 'Speaker', img: '/resume-3.png', hasPhoto: false, columns: 2 },
  { id: 't20', title: 'Executive', img: '/resume-4.png', hasPhoto: true, columns: 2, recommended: true },
  { id: 't21', title: 'One Page', img: '/resume-1.png', hasPhoto: false, columns: 1 },
  { id: 't22', title: 'Modern Side', img: '/resume-2.png', hasPhoto: true, columns: 2 },
  { id: 't23', title: 'Minimal Blue', img: '/resume-3.png', hasPhoto: false, columns: 1 },
  { id: 't24', title: 'Clean Split', img: '/resume-4.png', hasPhoto: true, columns: 2 },
];


export const TEMPLATES_MAP: Record<string, any> = {
  t1: Template01,
  t2: Template02,
};