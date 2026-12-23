'use client';

import React, { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Send, CheckCircle2, Phone, User, Mail } from 'lucide-react';
import { useEnquiry } from './useEnquiry';

const admissionSchema = z.object({
  parent_name: z.string().trim().max(100).min(2, 'Please enter parent/guardian name'),
  phone: z.string().regex(/^[0-9+ -]{10,15}$/, 'Please enter a valid 10-digit phone number'),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  child_name: z.string().optional().or(z.literal('')),
  child_age_group: z.string().min(1, 'Please select age group'),
  interested_class: z.enum(['Playgroup', 'Nursery', 'LKG', 'UKG'], {
    errorMap: () => ({ message: 'Please select class' }),
  }),
  message: z.string().optional(),
});

type AdmissionFormData = z.infer<typeof admissionSchema>;

interface AdmissionModalProps {
  session?: string;
  classes?: AdmissionFormData['interested_class'][];
  onClose: () => void;
  defaultClass?: 'Playgroup' | 'Nursery' | 'LKG' | 'UKG';
}

export const AdmissionModal: React.FC<AdmissionModalProps> = ({
  session,
  onClose,
  defaultClass = 'Playgroup',
  classes = ['Playgroup', 'Nursery', 'LKG', 'UKG'],
}) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function closeDialog() {
    dialog.current?.close();
    onClose();
  }

  const { submit, verification, submittedRef, isSubmitting, disabled } = useEnquiry('admission');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdmissionFormData>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      parent_name: '',
      phone: '',
      email: '',
      child_name: '',
      child_age_group: '',
      interested_class: defaultClass,
      message: '',
    },
  });

  return (
    <dialog ref={dialog} aria-label="Admission enquiry" onCancel={closeDialog}
      className="enquiry-dialog bg-brand-cream text-brand-brown">
      <div className="relative p-5 sm:p-8">
        {/* Close Button */}
        <button
          onClick={closeDialog}
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white hover:bg-brand-orange hover:text-white border border-brand-orange/30 flex items-center justify-center transition-all z-10 shadow-sm"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedRef ? (
          /* Confirmation State */
          <div role="status" className="text-center py-6">
            <div className="w-20 h-20 rounded-full bg-brand-green/20 text-brand-green flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
            </div>
            <h3 className="text-2xl md:text-3xl font-bubble text-brand-brown mb-2">
              Enquiry Received with Joy!
            </h3>
            <p className="text-stone-600 mb-6 font-medium">
              Thank you for considering The Little Master’s Play Way School. Our admissions coordinator will connect with you shortly for a warm campus walkthrough.
            </p>

            <div className="bg-white rounded-2xl p-4 border-2 border-dashed border-brand-orange/40 max-w-sm mx-auto mb-6">
              <p className="text-xs uppercase font-bold tracking-wider text-stone-500 mb-1">
                Your Enquiry Reference ID
              </p>
              <p className="text-2xl font-bubble text-brand-deepOrange tracking-wide font-extrabold">
                {submittedRef}
              </p>
            </div>

            <button
              onClick={closeDialog}
              className="px-8 py-3 rounded-full bg-brand-orange hover:bg-brand-deepOrange text-white font-bubble text-lg font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all"
            >
              Done & Explore Website
            </button>
          </div>
        ) : (
          /* Form State */
          <div>
            <h2 className="text-2xl sm:text-3xl font-bubble mr-12">Admission Enquiry</h2>
            <p className="text-stone-600 text-sm mt-2 mb-5">
              Ask about classes or arrange a school visit{session ? ' for ' + session : ''}.
            </p>

            <form onSubmit={handleSubmit(submit)} className="space-y-4">
              {/* Parent Name */}
              <div>
                <label htmlFor="enquiry-parent_name" className="block mb-1">
                  Parent or guardian name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    id="enquiry-parent_name" {...register('parent_name')}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all"
                  />
                </div>
                {errors.parent_name && (
                  <p className="text-xs text-brand-red font-semibold mt-1">{errors.parent_name.message}</p>
                )}
              </div>

              {/* Phone & Email Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="enquiry-phone" className="block mb-1">
                    Phone or WhatsApp number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                    <input
                      id="enquiry-phone" {...register('phone')}
                      type="tel" placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-brand-red font-semibold mt-1">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enquiry-email" className="block mb-1">
                    Email (optional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                    <input
                      type="email" id="enquiry-email" {...register('email')}
                      placeholder="parent@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-brand-red font-semibold mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>

              {/* Child Details Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="enquiry-child_name" className="block mb-1">
                    Child’s name (optional)
                  </label>
                  <input
                    maxLength={100} id="enquiry-child_name" {...register('child_name')}
                    placeholder="Child's first name"
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="enquiry-interested_class" className="block mb-1">
                    Interested class *
                  </label>
                  <select
                    id="enquiry-interested_class" {...register('interested_class')}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all cursor-pointer"
                  >
                    {classes.map(name => <option key={name} value={name}>{name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="enquiry-age" className="block mb-1">Child’s age group *</label>
                <select id="enquiry-age" {...register('child_age_group')}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30">
                  <option value="">Select age group</option>
                  <option>1.5 to 2.5 Years</option>
                  <option>2.5 to 3.5 Years</option>
                  <option>3.5 to 4.5 Years</option>
                  <option>4.5 to 5.5 Years</option>
                  <option>Other</option>
                </select>
                {errors.child_age_group && <p role="alert">{errors.child_age_group.message}</p>}
              </div>

              {/* Message */}
              <div>
                <label htmlFor="enquiry-message" className="block mb-1">
                  Questions or preferred visit time (optional)
                </label>
                <textarea
                  maxLength={1000} id="enquiry-message" {...register('message')}
                  rows={2}
                  placeholder="Tell us about your child or when you would like to visit..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brand-orange/30 focus:border-brand-orange focus:ring-2 focus:ring-brand-yellow/50 outline-none font-medium text-sm transition-all resize-none"
                />
              </div>

              {verification}
              <button
                type="submit"
                disabled={disabled}
                className="w-full py-3.5 rounded-2xl bg-brand-orange text-white font-bubble text-lg font-bold shadow-playful-orange hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer mt-2"
              >
                {isSubmitting ? (
                  <span>Sending Enquiry...</span>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Submit Admission Enquiry</span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-stone-500 font-medium">
                We’ll use your details to respond to this enquiry.
              </p>
            </form>
          </div>
        )}
      </div>
    </dialog>
  );
};
