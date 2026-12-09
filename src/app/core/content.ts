import departmentsJson from '../../content/ar/departments.json';
import admissionJson from '../../content/ar/admission.json';
import contactJson from '../../content/ar/contact.json';
import newsJson from '../../content/ar/news.json';

export interface Department {
  id: string;
  name: string;
  color: string;
  text: string;
  /** "soon" = القسم غير مفعّل بعد ويظهر بوسم «قريباً» */
  status?: string;
  about: readonly string[];
  vision: string;
  mission: string;
  /** قد يكون فارغاً إن لم تذكره وثائق المعهد لهذا القسم */
  goals: string;
  study: string;
}

export interface NewsItem {
  id: string;
  title: string;
}

export const DEPARTMENTS: readonly Department[] = departmentsJson;
export const NEWS: readonly NewsItem[] = newsJson;

export interface Contact {
  address: string;
  phones: readonly { label: string; tel: string }[];
  email: string;
}

export const CONTACT: Contact = contactJson;

export interface Admission {
  conditions: readonly string[];
  documents: readonly string[];
  study: readonly string[];
  transfer: readonly string[];
}

export const ADMISSION: Admission = admissionJson;
