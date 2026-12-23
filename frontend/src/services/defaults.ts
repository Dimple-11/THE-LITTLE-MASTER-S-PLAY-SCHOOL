import type {
  SchoolSettings,
  Program,
  GalleryCategory,
  SchoolEvent,
  Announcement,
  FAQ,
  PageContent,
} from '@/types';

// Default initial data matching seed.sql
export const DEFAULT_SETTINGS: SchoolSettings = {
  id: 'school-settings-1',
  school_name: "The Little Master's Play Way School",
  tagline: "Little Steps, Big Dreams!",
  academic_session: "2027-28",
  phone: "",
  whatsapp: "",
  email: "",
  address: "Sainik Nagar, Uttam Nagar, New Delhi",
  timings: "Mon - Fri: 9:00 AM - 1:00 PM",
  google_maps_url: "",
  facebook_url: "https://facebook.com",
  instagram_url: "https://www.instagram.com/the_little_masters_play_school/",
  youtube_url: "https://youtube.com",
  is_admission_open: true,
};

export const DEFAULT_PROGRAMS: Program[] = [
  {
    id: 'prog-1',
    slug: 'playgroup',
    name: 'Playgroup',
    age_group: '1.5 to 2.5 Years',
    timing: '9:30 AM - 12:00 PM',
    badge_color: 'yellow',
    short_description: 'A gentle and joyful first step away from home focused on sensory play, curiosity, and emotional warmth.',
    full_description: 'Our Playgroup program introduces children to a loving, secure, and cheerful world of discovery. Through soft music, tactile textures, storytelling, and free play, toddlers build emotional security and communication.',
    learning_objectives: [
      'Sensory exploration and fine motor control',
      'Early language stimulation and vocabulary through rhymes',
      'Social comfort, sharing, and peer interaction',
      'Gentle transition and routine building'
    ],
    key_features: [
      'Low child-to-teacher ratio (1:6)',
      'Sensory play stations & safe soft corners',
      'Music & movement sessions daily'
    ],
    display_order: 1,
    is_active: true,
  },
  {
    id: 'prog-2',
    slug: 'nursery',
    name: 'Nursery',
    age_group: '2.5 to 3.5 Years',
    timing: '9:00 AM - 12:30 PM',
    badge_color: 'orange',
    short_description: 'Sparking curiosity, foundational phonics, color wonder, and expressive creativity in a joyful atmosphere.',
    full_description: 'In Nursery, children expand their horizons through structured play, phonetic songs, creative art, and theme-based activities that celebrate their natural wonder.',
    learning_objectives: [
      'Pre-reading readiness and phonemic awareness',
      'Number sense, counting, and pattern recognition',
      'Creative self-expression with colors, shapes, and clay',
      'Confidence in expressing thoughts and feelings'
    ],
    key_features: [
      'Storytelling theatre & puppet circle',
      'Colour & shape learning lab',
      'Gross motor obstacle fun and outdoor games'
    ],
    display_order: 2,
    is_active: true,
  },
  {
    id: 'prog-3',
    slug: 'lkg',
    name: 'Junior KG (LKG)',
    age_group: '3.5 to 4.5 Years',
    timing: '9:00 AM - 1:15 PM',
    badge_color: 'blue',
    short_description: 'Structured early literacy, numeracy, logical thinking, and collaborative team play.',
    full_description: 'LKG bridges instinctive curiosity with systematic concepts. Children begin reading two-letter blends, understanding quantities, exploring basic science phenomena, and expressing thoughts articulately.',
    learning_objectives: [
      'Letter-sound blending and early sight words',
      'Quantitative math: counting up to 50, addition concepts',
      'Scientific curiosity: weather, animals, plants, and community helpers',
      'Collaborative teamwork and problem solving'
    ],
    key_features: [
      'Interactive literacy corner',
      'Hands-on math manipulative games',
      'Speech, rhythm, and confidence builders'
    ],
    display_order: 3,
    is_active: true,
  },
  {
    id: 'prog-4',
    slug: 'ukg',
    name: 'Senior KG (UKG)',
    age_group: '4.5 to 5.5 Years',
    timing: '9:00 AM - 1:30 PM',
    badge_color: 'green',
    short_description: 'Comprehensive readiness for primary school with strong reading, creative writing, arithmetic, and leadership.',
    full_description: 'UKG equips young scholars with the confidence, critical thinking, language richness, and joyful discipline needed to excel in formal primary education.',
    learning_objectives: [
      'Fluent sentence reading, comprehension, and expressive writing',
      'Math operations: addition, subtraction, time, and money awareness',
      'General awareness: environment, geography concepts, and logical reasoning',
      'Leadership, independence, self-management, and project work'
    ],
    key_features: [
      'Primary school readiness curriculum',
      'Show-and-tell public speaking practice',
      'STEM exploration & creative problem-solving'
    ],
    display_order: 4,
    is_active: true,
  },
];

export const DEFAULT_CATEGORIES: GalleryCategory[] = [
  { id: 'cat-1', slug: 'all', name: 'All Photos', display_order: 0, is_active: true },
  { id: 'cat-2', slug: 'classrooms', name: 'Classrooms & Spaces', display_order: 1, is_active: true },
  { id: 'cat-3', slug: 'activities', name: 'Creative Activities', display_order: 2, is_active: true },
  { id: 'cat-4', slug: 'celebrations', name: 'Celebrations & Festivals', display_order: 3, is_active: true },
  { id: 'cat-5', slug: 'sports', name: 'Sports & Play', display_order: 4, is_active: true },
  { id: 'cat-6', slug: 'school-moments', name: 'School Moments', display_order: 5, is_active: true },
];

export const DEFAULT_EVENTS: SchoolEvent[] = [
  {
    id: 'event-1',
    title: 'Annual Sports & Splash Day',
    slug: 'annual-sports-day',
    event_date: '2026-11-20',
    start_time: '09:30 AM',
    end_time: '12:30 PM',
    location: 'School Playground & Green Lawn',
    short_description: 'A day of cheerful obstacle races, relay fun, and ribbon games celebrating active little bodies!',
    full_details: 'Parents are cordially invited to cheer our tiny athletes as they participate in fun balancing games, bean bag toss, and rainbow parachute drills.',
    is_published: true,
    is_featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'event-2',
    title: 'Colors & Rhymes Carnival',
    slug: 'colors-carnival',
    event_date: '2026-12-05',
    start_time: '10:00 AM',
    end_time: '01:00 PM',
    location: 'Open Activity Amphitheatre',
    short_description: 'An interactive showcase of children’s artwork, music performances, and puppet theater.',
    full_details: 'Join us for a joyful celebration of creativity! Each child will exhibit their own colorful clay models, finger paintings, and perform lively nursery rhymes.',
    is_published: true,
    is_featured: true,
    created_at: new Date().toISOString(),
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Admissions Open for Academic Session 2027-28',
    category: 'Admissions',
    content: 'Enquiries and campus visits are now open for Playgroup, Nursery, LKG, and UKG. Limited seats per batch to preserve our high teacher-to-student care ratio.',
    priority: 'high',
    is_pinned: true,
    is_published: true,
    published_date: '2026-11-01',
    created_at: new Date().toISOString(),
  },
  {
    id: 'ann-2',
    title: 'Winter Uniform & Activity Kit Distribution',
    category: 'General Notice',
    content: 'School uniform sets and winter play jackets can be collected from the school administrative desk between 10:00 AM and 1:00 PM on weekdays.',
    priority: 'normal',
    is_pinned: false,
    is_published: true,
    published_date: '2026-11-02',
    created_at: new Date().toISOString(),
  },
];

export const DEFAULT_FAQS: FAQ[] = [
  {
    id: 'faq-1',
    category: 'Admissions',
    question: 'What is the age criteria for Playgroup and Nursery?',
    answer: 'For Playgroup, children should be between 1.5 and 2.5 years old. For Nursery, the age is 2.5 to 3.5 years as of the beginning of the academic session.',
    display_order: 1,
    is_published: true,
  },
  {
    id: 'faq-2',
    category: 'Admissions',
    question: 'What documents are required during admission?',
    answer: 'Required documents include: Child’s Birth Certificate (copy), 4 passport-size photographs of the child, 2 photographs each of parents/guardians, address proof, and immunization/vaccination record.',
    display_order: 2,
    is_published: true,
  },
  {
    id: 'faq-3',
    category: 'Academics & Care',
    question: 'What is your student-to-teacher ratio?',
    answer: 'We strictly maintain a caring 1:6 ratio for Playgroup and 1:10 for Nursery to UKG, supported by attentive female caretakers (didis) at all times.',
    display_order: 3,
    is_published: true,
  },
  {
    id: 'faq-4',
    category: 'Safety & Hygiene',
    question: 'How do you maintain campus safety and hygiene?',
    answer: 'Our campus is fully child-proofed with rounded furniture corners, non-slip flooring, age-adapted child washrooms, CCTV coverage, and clean filtered drinking water.',
    display_order: 4,
    is_published: true,
  },
  {
    id: 'faq-5',
    category: 'Timings',
    question: 'What are the daily school timings?',
    answer: 'Playgroup & Nursery attend from 9:00 AM to 12:30 PM. LKG & UKG attend from 9:00 AM to 1:30 PM, Monday through Friday.',
    display_order: 5,
    is_published: true,
  },
];

export const DEFAULT_PAGE_CONTENT: Record<string, PageContent> = {
  home_hero: {
    id: 'pc-1',
    section_key: 'home_hero',
    title: 'Little Steps, Big Dreams!',
    subtitle: 'At The Little Master’s Play Way School, children learn through stories, art and play, from Playgroup to UKG.',
    body_text: '',
  },
  home_welcome: {
    id: 'pc-2',
    section_key: 'home_welcome',
    title: "Welcome to The Little Master's Play Way School",
    subtitle: "A warm, nurturing second home where little hearts feel secure and cherished",
    body_text: "At The Little Master's Play Way School, we believe early childhood is a precious chapter of boundless curiosity. We provide an enchanting, safe, and joyful ecosystem where children learn through tactile play, musical rhymes, storytelling, and friendship.",
  },
  uniform_info: {
    id: 'pc-uniform',
    section_key: 'uniform_info',
    title: 'School Uniform',
    body_text: 'Our uniform is designed for comfort, safety and a sense of belonging. The bright sunshine yellow upper and tangerine orange accents reflect the cheerful spirit of our school. Detailed dress-code guidelines can be updated by school management.',
  },
  principals_message: {
    id: 'pc-3',
    section_key: 'principals_message',
    title: "Message from the Principal",
    subtitle: "Nurturing tender beginnings into confident futures",
    body_text: "Dear Parents and Friends, It is a profound privilege to welcome you to our joyful school family. Early childhood education is not about rigid drills—it is about igniting the spark of natural curiosity, teaching children how to communicate their feelings, and showering them with unconditional warmth.",
  },
};
