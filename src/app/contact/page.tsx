import { Mail, MapPin, Phone } from "lucide-react";

export const metadata = {
  title: "Contact Us - Aura-e-Awadh",
  description: "Get in touch with us.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-12 text-center text-4xl font-bold text-stone-950">Contact Us</h1>
      
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-24">
        
        {/* Contact Info */}
        <div>
          <h2 className="mb-6 text-2xl font-semibold text-stone-900">Get in Touch</h2>
          <p className="mb-8 text-stone-600">
            We'd love to hear from you! Whether you have a question about our clothing, pricing, or anything else, our team is ready to answer all your questions.
          </p>

          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-stone-100 p-3">
                <MapPin className="h-6 w-6 text-stone-700" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">Address</h3>
                <p className="mt-1 text-stone-600">
                  Thakurganj Luknow 226003
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-full bg-stone-100 p-3">
                <Phone className="h-6 w-6 text-stone-700" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">Phone</h3>
                <p className="mt-1 text-stone-600">
                  +91 7652082597
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-full bg-stone-100 p-3">
                <Mail className="h-6 w-6 text-stone-700" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">Email</h3>
                <p className="mt-1 text-stone-600">
                  ayushchaudhary7652@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-2xl bg-stone-50 p-8 shadow-sm border border-stone-100">
          <h2 className="mb-6 text-2xl font-semibold text-stone-900">Send us a Message</h2>
          <form className="flex flex-col gap-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-stone-700">
                Your Name *
              </label>
              <input
                type="text"
                id="name"
                className="block w-full rounded-md border border-stone-300 py-3 px-4 focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-stone-700">
                Your Email *
              </label>
              <input
                type="email"
                id="email"
                className="block w-full rounded-md border border-stone-300 py-3 px-4 focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
                required
              />
            </div>

            <div>
              <label htmlFor="subject" className="mb-2 block text-sm font-medium text-stone-700">
                Subject
              </label>
              <input
                type="text"
                id="subject"
                className="block w-full rounded-md border border-stone-300 py-3 px-4 focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
              />
            </div>

            <div>
              <label htmlFor="message" className="mb-2 block text-sm font-medium text-stone-700">
                Your Message *
              </label>
              <textarea
                id="message"
                rows={5}
                className="block w-full rounded-md border border-stone-300 py-3 px-4 focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
                required
              ></textarea>
            </div>
            
            <button
              type="button"
              className="mt-4 w-full rounded-full bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Send Message
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
