import Image from 'next/image';
import Link from 'next/link';
import { AdmissionButton } from '@/components/common/AdmissionProvider';
import { GalleryGrid } from './LifeAtSchool/GalleryGrid';
import {
  Sparkles,
  ArrowRight,
  Heart,
  Smile,
  ShieldCheck, BookOpen, Paintbrush, Dumbbell, Music, Droplets, Megaphone,
  Star,
  Users,
  Compass,
  Calendar,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  ChevronRight,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import type { Program, SchoolEvent, Announcement, GalleryItem, SchoolSettings, PageContent } from '@/types';
import { SchoolIntro } from './SchoolIntro';
import { schoolContact } from './Contact/school-contact';
import {
  ArtCraftIcon,
  StorytellingIcon,
  MusicDanceIcon,
  SportsIcon,
  CelebrationsIcon,
  CreativeLearningIcon,
} from '@/components/illustrations/ActivityIllustrations';
import { QuoteMarquee } from '@/components/common/QuoteMarquee';

interface HomeProps {
  settings: SchoolSettings;
  heroContent: PageContent | null;
  welcomeContent: PageContent | null;
  uniformContent: PageContent | null;
  programs: Program[];
  events: SchoolEvent[];
  announcements: Announcement[];
  galleryItems: GalleryItem[];
}

export function Home({ settings, heroContent, welcomeContent, uniformContent, programs, events, announcements, galleryItems }: HomeProps) {
  const { address, phone, whatsapp, email, timings, mapUrl } = schoolContact(settings);

  return (
    <div className="school-home">
      <SchoolIntro hero={heroContent} programs={programs} settings={settings} />
      {/* PINNED ANNOUNCEMENTS (IF ANY) */}
      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-cream rounded-3xl p-5 md:p-7 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-brand-orange text-white flex items-center justify-center flex-shrink-0 font-bubble text-lg font-bold">
                <Megaphone size={22} />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-deepOrange">
                  Latest Announcement
                </span>
                <h4 className="font-bubble text-base md:text-lg text-brand-brown font-bold">
                  {announcements[0].title}
                </h4>
                <p className="text-stone-600 text-xs md:text-sm line-clamp-1">
                  {announcements[0].content}
                </p>
              </div>
            </div>

            <Link
              href="/parents"
              className="px-4 py-2 rounded-full bg-white hover:bg-brand-orange hover:text-white border border-brand-orange/40 text-brand-deepOrange font-bubble text-xs md:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View All Notices</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* WELCOME TO OUR SCHOOL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Visual Column */}
            <div className="lg:col-span-5 text-center">
              <Image src="/logo.png" width={224} height={336} sizes="(max-width: 767px) 144px, 224px" loading="lazy" alt="School emblem"
                className="w-36 md:w-56 h-auto mx-auto" />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bubble text-brand-brown leading-tight">
                {welcomeContent?.title || "Welcome to The Little Master's Play Way School"}
              </h2>

              <p className="text-lg font-semibold text-brand-deepOrange">
                {welcomeContent?.subtitle || 'A warm, nurturing second home where little hearts feel secure and cherished.'}
              </p>

              <p className="text-stone-600 leading-relaxed font-medium">
                {welcomeContent?.body_text ||
                  "At The Little Master's Play Way School, we believe childhood is a sacred season of wonder. Our play-centric curriculum inspires children to ask questions, explore colors, embrace friendships, and build a lifelong love for learning in a safe, affectionate, and stimulating environment."}
              </p>

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-brand-deepOrange hover:text-brand-orange font-bubble text-base font-bold underline decoration-2 underline-offset-4"
                >
                  <span>Read Our Complete Story & Philosophy</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US (6 PILLARS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mt-2 mb-3">
            Six Pillars of Joyful Learning
          </h2>
          <p className="text-stone-600 font-medium">
            Every day is thoughtfully shaped to inspire young hearts and active minds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Learning Through Play',
              desc: 'Children learn best when their hands are busy and hearts are smiling. Our tactile toys and sensory puzzles turn curiosity into knowledge.',
              color: 'border-brand-yellow bg-white',
              badge: 'bg-brand-yellow text-brand-brown',
              icon: Smile,
              image: '/Learning_thorugh_play.png',
              alt: 'Children exploring through play at school',
            },
            {
              title: 'Creative Development',
              desc: 'From messy finger-painting to modeling soft dough, we encourage unfettered imagination and original self-expression.',
              color: 'border-brand-orange bg-white',
              badge: 'bg-brand-orange text-white',
              icon: Sparkles,
              image: '/Creative_developmnet.png',
              alt: 'Children engaged in creative development activity',
            },
            {
              title: 'Caring Environment',
              desc: 'Gentle, trained educators and attentive caretakers ensure every child feels emotionally secure, listened to, and loved.',
              color: 'border-brand-red bg-white',
              badge: 'bg-brand-red text-white',
              icon: Heart,
              image: '/Caring_environment.png',
              alt: 'A caring classroom environment at school',
            },
            {
              title: 'Confidence Building',
              desc: 'Show-and-tell circles, stage performances, and rhyme recitals help little ones speak boldly and discover their unique voice.',
              color: 'border-brand-blue bg-white',
              badge: 'bg-brand-blue text-white',
              icon: Star,
              image: '/confidence_building.png',
              alt: 'Child building confidence through classroom activities',
            },
            {
              title: 'Social Development',
              desc: 'We cultivate kindness, sharing, waiting for one’s turn, empathy, and joyful camaraderie through group games and collaborative projects.',
              color: 'border-brand-green bg-white',
              badge: 'bg-brand-green text-white',
              icon: Users,
              image: '/Social_development.png',
              alt: 'Children playing together and developing social skills',
            },
            {
              title: 'Activity-Based Curriculum',
              desc: 'Every week explores a vibrant theme—from animals and seasons to community heroes—bringing concepts to vivid life.',
              color: 'border-brand-deepOrange bg-white',
              badge: 'bg-brand-deepOrange text-white',
              icon: Compass,
              image: '/Activity_based_curriculam.png',
              alt: 'Children participating in an activity-based curriculum',
            },
          ].map((pillar, idx) => (
            <div
              key={idx}
              className={`group rounded-4xl border-2 ${pillar.color} shadow-card hover:shadow-playful hover:-translate-y-1.5 transition-all overflow-hidden flex flex-col`}
            >
              <div className="relative h-44 overflow-hidden bg-brand-cream border-b-2 border-brand-yellow/50">
                <Image
                  fill
                  sizes="(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 360px"
                  src={pillar.image}
                  alt={pillar.alt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className={`w-11 h-11 rounded-2xl ${pillar.badge} flex items-center justify-center mb-3 shadow-sm -mt-10 relative z-10 border-2 border-white`}>
                  <pillar.icon className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bubble text-brand-brown mb-2">{pillar.title}</h3>
                <p className="text-stone-600 text-sm leading-relaxed font-medium">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <QuoteMarquee />

      {/* LEARNING THROUGH ACTIVITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mt-2 mb-3">
            Learning Through Activities
          </h2>
          <p className="text-stone-600 font-medium">
            Where creativity flows freely and every lesson is a delightful game.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { name: 'Art & Craft', icon: <ArtCraftIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Colors, clay & collages' },
            { name: 'Storytelling', icon: <StorytellingIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Puppets & picture books' },
            { name: 'Music & Dance', icon: <MusicDanceIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Rhythm, bells & songs' },
            { name: 'Sports & Play', icon: <SportsIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Obstacle fun & balance' },
            { name: 'Celebrations', icon: <CelebrationsIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Festivals & color days' },
            { name: 'Creative STEM', icon: <CreativeLearningIcon className="w-16 h-16 mx-auto mb-2" />, desc: 'Sensory science sparks' },
          ].map((act, idx) => (
            <div
              key={idx}
              className="p-3 text-center flex flex-col items-center justify-center hover:-translate-y-1.5 hover:scale-[1.02] transition-all"
            >
              {act.icon}
              <h4 className="font-bubble text-base text-brand-brown font-bold">{act.name}</h4>
              <p className="text-stone-500 text-xs font-semibold mt-1">{act.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OUR SCHOOL ENVIRONMENT (ILLUSTRATED CARDS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-cream rounded-4xl p-6 md:p-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mt-2 mb-3">
              Our Thoughtful Learning Environment
            </h2>
            <p className="text-stone-600 font-medium">
              Child-proportioned, safety-certified spaces designed for laughter, wonder, and security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Sensory Activity Studio',
                desc: 'Soft textured floors, Montessori tactile cubes, play dough tables, and water-sand sensory tubs.',
                icon: Paintbrush,
              },
              {
                title: 'Little Readers’ Treehouse',
                desc: 'Cozy cushions, soft lighting, and hundreds of vibrant picture storybooks within easy child reach.',
                icon: BookOpen,
              },
              {
                title: 'Safe Soft Play & Outdoor Lawn',
                desc: 'Rounded rubberized corners, gentle slides, mini obstacle courses, and green grass for running.',
                icon: Dumbbell,
              },
              {
                title: 'Hygiene-First Child Washrooms',
                desc: 'Miniature toilets, low-height warm-water sinks, sanitized touchpoints, and dedicated female attendants.',
                icon: Droplets,
              },
              {
                title: 'Music & Movement Arena',
                desc: 'Xylophones, tambourines, soft floor mats, and open space for rhythmic morning yoga and joyful dance.',
                icon: Music,
              },
              {
                title: 'Gated Secure Reception',
                desc: 'Full CCTV monitoring, verified pickup cards, and single secure entry to protect our young scholars.',
                icon: ShieldCheck,
              },
            ].map((facility, idx) => (
              <div
                key={idx}
                className="p-2"
              >
                <facility.icon size={30} className="text-brand-blue mb-3" />
                <h3 className="font-bubble text-xl text-brand-brown mb-2">{facility.title}</h3>
                <p className="text-stone-600 text-sm font-medium leading-relaxed">{facility.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* OUR SCHOOL UNIFORM */}
      <section id="school-uniform" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-5xl p-8 md:p-14 border-4 border-brand-yellow/60 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 text-center">
            <Image
              width={1086}
              height={1448}
              sizes="(max-width: 767px) 256px, 320px"
              src="/dress.png"
              alt="The Little Master's Play Way School uniform"
              loading="lazy"
              className="w-64 md:w-80 h-auto mx-auto drop-shadow-xl"
            />
            <div className="mt-4 inline-block px-4 py-1.5 rounded-full bg-brand-cream border border-brand-orange/30 font-bubble text-xs font-bold text-brand-brown">
              Official Uniform Reference
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mt-2 mb-3">
              Our School Uniform
            </h2>
            <p className="text-stone-600 font-medium leading-relaxed">
              {uniformContent?.body_text ||
                'Our uniform is designed for comfort, safety and a sense of belonging. The bright sunshine yellow upper and tangerine orange accents reflect the cheerful spirit of our school. Detailed dress-code guidelines can be updated by school management.'}
            </p>
            <ul className="space-y-2 text-sm font-semibold text-stone-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-green" /> Comfortable, child-safe fabrics
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-blue" /> Bright, cheerful colour palette
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-orange" /> Easy for little hands to manage
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* PHOTO GALLERY */}
      {galleryItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mb-3">
              Campus Photo Gallery
            </h2>
            <p className="text-stone-600 font-medium">
              A window into the joy, friendships, and milestone moments at our school.
            </p>
          </div>

          <GalleryGrid items={galleryItems} />
          <div className="pt-6 text-center">
            <Link href="/gallery" className="inline-flex items-center gap-2 font-bubble text-brand-blue underline">
              View all photos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* EVENTS AND CELEBRATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-5xl font-bubble text-brand-brown mt-2 mb-3">
            Upcoming Events & Celebrations
          </h2>
          <p className="text-stone-600 font-medium">
            Exciting milestones, carnival days, and festive gatherings for our students and families.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="bg-white rounded-4xl p-8 border-2 border-brand-yellow text-center max-w-md mx-auto">
            <Calendar className="w-12 h-12 text-brand-orange mx-auto mb-3" />
            <h4 className="font-bubble text-xl text-brand-brown mb-1">Events Calendar Coming Soon</h4>
            <p className="text-stone-600 text-sm">
              Our seasonal celebrations schedule will be updated right here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-4xl p-6 border-2 border-brand-orange/30 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-deepOrange uppercase tracking-wider mb-2">
                    <Calendar className="w-4 h-4" />
                    <time dateTime={evt.event_date}>{evt.event_date}</time>
                    {evt.start_time && (
                      <>
                        <span>•</span>
                        <Clock className="w-4 h-4" />
                        <span>{evt.start_time}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-2xl font-bubble text-brand-brown mb-2">{evt.title}</h3>
                  <p className="text-stone-600 text-sm leading-relaxed mb-4">{evt.short_description}</p>
                </div>

                <div className="pt-3 border-t border-brand-cream flex items-center justify-between text-xs text-stone-500 font-bold">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-red" />
                    <span>{evt.location || 'School Campus'}</span>
                  </span>
                  <Link href="/events" className="text-brand-orange hover:underline">
                    Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ADMISSION CTA */}
      {settings.is_admission_open && <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--ink)] rounded-5xl p-8 md:p-14 text-white text-center shadow-playful-orange relative overflow-hidden">
          {/* Subtle floating dots */}
          <div className="absolute inset-0 bg-dots opacity-20 pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 text-brand-yellow font-bubble text-xs md:text-sm font-bold uppercase tracking-wider">
              Admissions Open{settings.academic_session ? ` ${settings.academic_session}` : ''}
            </span>

            <h2 className="text-3xl sm:text-5xl md:text-6xl font-bubble text-white leading-tight">
              Every Big Journey Begins With A Little Step!
            </h2>

            <p className="text-white/90 text-base md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
              Give your child the gift of a joyful childhood, compassionate mentors, and a lifelong thirst for learning.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <AdmissionButton
                className="px-8 py-4 rounded-full bg-brand-yellow hover:bg-white text-brand-brown font-bubble text-lg font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Enquire About Admission
              </AdmissionButton>

              {phone && (
                <a
                  href={phone.href}
                  className="px-7 py-4 rounded-full bg-white/20 hover:bg-white/30 text-white font-bubble text-lg font-bold border-2 border-white/40 transition-all flex items-center gap-2"
                >
                  <Phone className="w-5 h-5" />
                  <span>Call Admissions</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>}

      {/* CONTACT & MAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="px-2 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Contact Details */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h3 className="text-3xl md:text-4xl font-bubble text-brand-brown mt-2">
                  Visit The Little Master&apos;s
                </h3>
                <p className="text-stone-600 font-medium text-sm mt-1">
                  We warmly invite you for a personal walkthrough of our classrooms and play areas.
                </p>
              </div>

              <div className="space-y-4 text-sm font-semibold">
                {address && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-red/10 text-brand-red flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-stone-500 font-bold block uppercase">Campus Address</span>
                      <span className="text-brand-brown">{address}</span>
                    </div>
                  </div>
                )}
                {phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-stone-500 font-bold block uppercase">Call Us Directly</span>
                      <a href={phone.href} className="text-brand-deepOrange hover:underline">
                        {phone.label}
                      </a>
                    </div>
                  </div>
                )}
                {whatsapp && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-green/10 text-brand-green flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-stone-500 font-bold block uppercase">WhatsApp Coordinator</span>
                      <a
                        href={whatsapp.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-green hover:underline"
                      >
                        {whatsapp.label}
                      </a>
                    </div>
                  </div>
                )}
                {email && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-stone-500 font-bold block uppercase">Email Inquiries</span>
                      <a href={email.href} className="text-brand-blue hover:underline">
                        {email.label}
                      </a>
                    </div>
                  </div>
                )}
                {timings && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-yellow/30 text-brand-brown flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-stone-500 font-bold block uppercase">School Timings</span>
                      <span className="text-stone-700">{timings}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Map Placeholder / Card */}
            <div className="lg:col-span-6">
              <div className="bg-brand-cream border-2 border-dashed border-brand-orange/40 rounded-4xl p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-brand-orange/20 text-brand-orange flex items-center justify-center mx-auto">
                  <MapPin className="w-8 h-8" />
                </div>
                <h4 className="font-bubble text-xl text-brand-brown">
                  Campus Directions
                </h4>
                {mapUrl ? (
                  <>
                    <p className="text-stone-600 text-xs sm:text-sm max-w-sm mx-auto">
                      Located conveniently near playparks and family neighborhoods with easy drop-off and pickup parking.
                    </p>
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-orange text-white font-bubble text-sm font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </>
                ) : (
                  <Link href="/contact" className="inline-flex px-6 py-2.5 rounded-full bg-brand-orange text-white font-bubble text-sm font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all">
                    Ask the school for directions
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
