import Link from 'next/link';

export function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-brand-yellow/40 text-brand-deepOrange font-bubble text-sm font-bold uppercase tracking-wider">
          Legal &amp; Privacy
        </span>
        <h1 className="text-4xl md:text-5xl font-bubble text-brand-brown">Privacy Policy</h1>
        <p className="text-stone-600 text-sm">Updated December 2026</p>
      </div>

      <div className="bg-white rounded-5xl p-8 md:p-12 border-3 border-brand-yellow shadow-card space-y-6 text-stone-700 leading-relaxed font-medium text-sm">
        <h2 className="font-bubble text-xl text-brand-brown">Enquiries and contact messages</h2>
        <p>
          When you send us an enquiry, we collect your name, phone number and any email address or message you provide.
          For admission enquiries we also collect your child&apos;s age group, the class you choose and your child&apos;s name if you provide it.
          We use these details to respond to your questions, discuss admissions or arrange a school visit.
        </p>

        <h2 className="font-bubble text-xl text-brand-brown">How the website handles enquiries</h2>
        <p>
          Supabase processes form submissions and stores enquiry records for staff with access. We use Resend to email the school an alert and, if you give us your email address, to send you an acknowledgement with your enquiry reference.
        </p>
        <p>
          Cloudflare Turnstile checks for automated form submissions and processes technical information such as your IP address and browser details.{' '}
          <a href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/" className="text-brand-blue underline underline-offset-2">
            Cloudflare&apos;s Turnstile privacy notice
          </a>
        </p>

        <h2 className="font-bubble text-xl text-brand-brown">School photographs</h2>
        <p>
          The school reviews photographs and records permission before approving them for the website. We use Cloudinary to store originals for review and deliver approved display copies to the gallery.
        </p>
        <p>
          Parents and guardians can use the{' '}
          <Link href="/contact" className="text-brand-blue underline underline-offset-2">school contact form</Link>{' '}
          to ask a privacy question or withdraw permission for a photo of their child. To help the school find the photo, include the gallery page link or the photo caption if you have it.
        </p>
      </div>
    </div>
  );
}
