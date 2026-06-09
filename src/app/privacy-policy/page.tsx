import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Aura-e-Awadh",
  description: "Privacy policy and terms for Aura-e-Awadh.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-stone-50 min-h-screen py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-stone-200">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Privacy Policy & Terms
            </h1>
            <p className="mt-4 text-stone-500">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          </div>

          <div className="prose prose-stone max-w-none prose-headings:font-bold prose-headings:text-stone-900 prose-a:text-rose-700 hover:prose-a:text-rose-800">
            <h2 className="text-2xl mt-8 mb-4 border-b border-stone-100 pb-2">1. Introduction</h2>
            <p className="mb-6 text-stone-600 leading-relaxed">
              Welcome to Aura-e-Awadh. This Privacy Policy describes how your personal information is collected, used, and shared when you visit or make a purchase from <Link href="/">auraeawadh.in</Link> (the "Site"). We value your privacy and are committed to protecting your personal data in accordance with applicable laws.
            </p>

            <h2 className="text-2xl mt-8 mb-4 border-b border-stone-100 pb-2">2. Information We Collect</h2>
            <p className="mb-4 text-stone-600 leading-relaxed">
              When you visit the Site, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device.
            </p>
            <ul className="list-disc pl-6 mb-6 text-stone-600 space-y-2">
              <li><strong>Order Information:</strong> When you make a purchase or attempt to make a purchase, we collect certain information from you, including your name, billing address, shipping address, payment information, email address, and phone number.</li>
              <li><strong>Account Information:</strong> If you create an account, we store your email and authentication details securely using our authentication provider.</li>
            </ul>

            <h2 className="text-2xl mt-8 mb-4 border-b border-stone-100 pb-2">3. How We Use Your Information</h2>
            <p className="mb-6 text-stone-600 leading-relaxed">
              We use the Order Information that we collect generally to fulfill any orders placed through the Site (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations). Additionally, we use this information to communicate with you and screen our orders for potential risk or fraud.
            </p>

            <div className="bg-rose-50 border-l-4 border-rose-500 p-6 my-8 rounded-r-lg">
              <h2 className="text-xl font-bold text-rose-900 m-0 mb-3">4. Cancellation & No-Refund Policy</h2>
              <p className="text-rose-800 leading-relaxed m-0">
                At Aura-e-Awadh, we maintain a strict quality control process for all our premium ethnic wear. Because of the exclusive and delicate nature of our garments:
              </p>
              <ul className="list-disc pl-6 mt-4 mb-0 text-rose-800 space-y-2 font-medium">
                <li><strong>All sales are strictly final.</strong> We do not offer refunds, returns, or exchanges once an order is successfully placed and shipped.</li>
                <li>Cancellations are only accepted within <strong>12 hours</strong> of placing the order, provided the order has not already been dispatched.</li>
                <li>In the rare event that you receive a physically damaged or defective product, you must contact our support team at <a href="mailto:care@auraeawadh.in" className="underline">care@auraeawadh.in</a> within 48 hours of delivery with an unboxing video as proof. Our team will review the claim and provide a replacement of the same item if approved.</li>
              </ul>
            </div>

            <h2 className="text-2xl mt-8 mb-4 border-b border-stone-100 pb-2">5. Data Sharing & Security</h2>
            <p className="mb-6 text-stone-600 leading-relaxed">
              We share your Personal Information with trusted third parties to help us use your Personal Information, as described above. We use Clerk for secure user authentication and MongoDB for data storage. We may also share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.
            </p>

            <h2 className="text-2xl mt-8 mb-4 border-b border-stone-100 pb-2">6. Contact Us</h2>
            <p className="mb-6 text-stone-600 leading-relaxed">
              For more information about our privacy practices, if you have questions, or if you would like to make a complaint, please contact us by e-mail at <a href="mailto:care@auraeawadh.in" className="font-medium">care@auraeawadh.in</a> or by mail using the details provided below:
            </p>
            <address className="not-italic text-stone-600 bg-stone-100 p-4 rounded-lg inline-block">
              <strong>Aura-e-Awadh</strong><br />
              330, Time Trade Center, Vesu Canal Rd<br />
              Magob, Surat, Gujarat 395011<br />
              Phone: +91 70414 24387
            </address>
          </div>
        </div>
      </div>
    </div>
  );
}
