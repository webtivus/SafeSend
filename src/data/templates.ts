export type TemplateCategory = 'onboarding' | 'updates' | 'delivery' | 'compliance';

export interface MessageTemplate {
  id: string;
  title: string;
  titleBn: string;
  category: TemplateCategory;
  summaryEn: string;
  summaryBn: string;
  body: string;
  isCustom?: boolean;
}

export const BUILTIN_TEMPLATES: MessageTemplate[] = [
  {
    id: 'before-start',
    title: 'Before Start',
    titleBn: 'কাজ শুরুর আগে',
    category: 'onboarding',
    summaryEn: 'Request logo, brand assets, website content, and hosting/dashboard access cleanly.',
    summaryBn: 'লোগো, কনটেন্ট ও ড্যাশবোর্ড অ্যাক্সেস নিরাপদভাবে চাওয়ার টেমপ্লেট।',
    body: `Hello {{clientName}},

As per your project requirements, I am ready to begin working on your website. To make sure the final result matches your expectations, could you please share the following details?

1. Logo:
If you already have a logo you would like to use, please attach it here. I will align the website color scheme with your branding.

2. Website Content:
If your text content and images are ready, please share them with me. Otherwise, feel free to send a short overview of your company and services, and I will structure and write the copy for you.

3. Website Address & Hosting:
I have noted your website address ({{previewUrl}}). To launch the live site, a hosting plan is required. Could you let me know if you already have hosting set up? Once ready, we will connect the website address and install WordPress.

To configure everything, please share your WordPress dashboard login details or temporary collaborator access here in our Fiverr chat. As soon as I receive these details, I will get started right away.

Best regards,`,
  },
  {
    id: 'first-update',
    title: 'First Update',
    titleBn: 'প্রথম আপডেট',
    category: 'updates',
    summaryEn: 'Share the first draft staging link and invite client revisions cleanly.',
    summaryBn: 'প্রথম ড্রাফট দেখানো ও সংশোধনের জন্য মতামত চাওয়ার টেমপ্লেট।',
    body: `Hello {{clientName}},

Here is a quick progress update on your project. I hope you are doing well.

Following your reference site and project brief, I have completed the first milestone on my development server:
- Designed the 7 core pages
- Styled the blog archive and single post layouts
- Added your branding, logo, and color palette
- Configured Elementor Pro with an official license
- Optimized layouts for desktop, tablet, and mobile screens

Please take a look at the live draft here: {{previewUrl}}

Take some time to browse through the site and share your thoughts. This is the first draft, so feel free to list any adjustments or suggestions you would like me to refine.

Note: Placeholder copy and sample sections are temporary and will be replaced once your final text is ready.

Let me know if you have any questions. I will respond as quickly as possible.

Best regards,`,
  },
  {
    id: 'extension-request',
    title: 'Extension Request',
    titleBn: 'সময় বৃদ্ধির অনুরোধ',
    category: 'updates',
    summaryEn: 'Politely ask the buyer to approve a timeline extension while awaiting feedback.',
    summaryBn: 'ক্লায়েন্টের মতামতের অপেক্ষায় থাকাকালীন ডেলিভারি সময় বাড়ানোর অনুরোধ।',
    body: `Hello {{clientName}},

Since I have completed the initial design phase of your website, I am currently waiting for your thoughts so we can finalize the remaining details.

Because the delivery deadline is approaching soon, could you please approve the extension request? This will give us comfortable time to apply your edits without rushing quality.

Thank you for your cooperation!`,
  },
  {
    id: 'delivery',
    title: 'Final Delivery',
    titleBn: 'ফাইনাল ডেলিভারি',
    category: 'delivery',
    summaryEn: 'Deliver completed project milestones with post-delivery Fiverr inbox support.',
    summaryBn: 'সম্পন্ন কাজ ও পরবর্তী ফ্রি সাপোর্টের বিবরণসহ ডেলিভারি মেসেজ।',
    body: `Hello {{clientName}},

I hope you are having a great week!

As requested in your project brief, I have completed and verified all deliverables:
- All core pages created and structured
- Service sections and key details configured
- Fully responsive across desktop, tablet, and mobile
- Built cleanly with Elementor Pro
- Transferred safely to your live hosting
- Contact forms and business details updated

Please take a look at the live result here: {{previewUrl}}

Even with a tight schedule, I prioritized clean structure and speed. If you need any minor tweaks or adjustments, simply drop a message in my Fiverr inbox anytime and I will take care of them.

I also provide {{supportDays}} days of complimentary support for this project via Fiverr chat.

Best regards,`,
  },
  {
    id: 'polite-decline',
    title: 'Polite Off-Platform Decline',
    titleBn: 'বাইরে যোগাযোগ এড়ানোর উত্তর',
    category: 'compliance',
    summaryEn: 'Safely decline WhatsApp/Email/Zoom requests while keeping the client happy.',
    summaryBn: 'ক্লায়েন্ট WhatsApp বা Email চাইলে ভদ্রভাবে ফাইভার ইনবক্সে রাখার উত্তর।',
    body: `Hello {{clientName}},

Thank you for reaching out! To keep everything protected and compliant with Fiverr Terms of Service, all communication, file sharing, and project milestones must stay right here inside Fiverr inbox.

If you would like to discuss details live, we can schedule a Fiverr Video Call directly through this chat. Please feel free to share your project brief or files here anytime, and I will gladly help you get started!

Best regards,`,
  },
  {
    id: 'custom-offer-pitch',
    title: 'Custom Offer Pitch',
    titleBn: 'কাস্টম অফার প্রস্তাব',
    category: 'onboarding',
    summaryEn: 'Send a clear project scope and Fiverr custom offer without flagged payment terms.',
    summaryBn: 'কোনো পেমেন্ট ফ্ল্যাগ ছাড়াই কাজের পরিধি ও কাস্টম অফার পাঠানোর টেমপ্লেট।',
    body: `Hello {{clientName}},

Thank you for sharing your requirements! Based on what you need, I have prepared a Fiverr Custom Offer covering the complete scope, timeline, and deliverables.

Included in this milestone:
- Custom responsive layout tailored to your brand
- Speed and mobile optimization
- Clean setup and testing before handover

Once you accept the custom offer on this thread, I can begin immediately. Let me know if you would like any adjustments to the scope!

Best regards,`,
  },
  {
    id: 'revision-followup',
    title: 'Revision Follow-Up',
    titleBn: 'রিভিশন ফলো-আপ',
    category: 'delivery',
    summaryEn: 'Notify the client after completing requested revisions without soliciting ratings.',
    summaryBn: 'সংশোধন সম্পন্ন হওয়ার পর নিরাপদ ভাষায় ক্লায়েন্টকে জানানো।',
    body: `Hello {{clientName}},

I have completed all the revisions you requested and updated the live preview: {{previewUrl}}

Please take a moment to check the updated sections and confirm if everything looks good on your end. If anything else needs fine-tuning, just send a quick note here in Fiverr inbox.

Best regards,`,
  },
];

export const SAMPLE_RISKY_DRAFT = `Hi! Please contact me on WhatsApp at +1-555-019-2834 or email me at alex.design@gmail.com so we can discuss the price and Stripe, PayPal, or Payoneer invoice outside Fiverr. After delivery, please leave a 5 star positive review! Also check my domain or join my Zoom call.`;
