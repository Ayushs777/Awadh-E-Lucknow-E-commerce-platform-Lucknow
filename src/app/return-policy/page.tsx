export const metadata = {
  title: "Return and Refund Policy | Aura-e-Awadh",
  description: "Return and Refund Policy for Aura-e-Awadh.",
};

export default function ReturnPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl mb-4">
        Return and Refund Policy
      </h1>
      <p className="text-sm text-stone-500 mb-10">Last updated: {new Date().toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' })}</p>

      <div className="prose prose-stone max-w-none text-stone-600 prose-headings:text-stone-950 prose-a:text-amber-800">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 mb-8 text-rose-900">
          <h2 className="mt-0 mb-2 text-xl font-bold text-rose-950">Strict No-Refund & No-Return Policy</h2>
          <p className="mb-0">
            At Aura-e-Awadh, we take immense pride in the premium quality and exclusivity of our Lucknow-inspired clothing. To maintain our strict hygiene standards and ensure that every customer receives a brand new, pristine garment, <strong>all sales are final. We do not offer returns, exchanges, or refunds under any circumstances.</strong>
          </p>
        </div>

        <h3>1. Final Sale Guarantee</h3>
        <p>
          Every item purchased directly from Aura-e-Awadh is considered a final sale. Before shipping, each garment undergoes a rigorous quality control check to guarantee it meets our premium standards. Because of this, we cannot accept products back into our inventory once they have been dispatched.
        </p>

        <h3>2. Defective or Damaged Items</h3>
        <p>
          While we ensure a strict multi-point inspection before packaging, if you receive an item that is genuinely defective or damaged during transit, please contact us within <strong>24 hours</strong> of receiving your delivery. 
        </p>
        <p>
          You must provide an unboxing video showing the sealed package being opened and clearly displaying the defect. Claims without a continuous, unedited unboxing video will not be entertained. If the defect is verified on our end, we may offer a replacement of the exact same item, subject to availability. <strong>No monetary refunds will be issued.</strong>
        </p>

        <h3>3. Order Cancellations</h3>
        <p>
          Orders once placed cannot be cancelled or modified. Our fulfillment process is highly automated to ensure lightning-fast delivery, meaning your order is processed immediately after confirmation.
        </p>

        <h3>4. Sizing and Fit</h3>
        <p>
          We provide detailed size charts and fit descriptions for all our garments. It is the customer&apos;s sole responsibility to check the size chart prior to placing an order. We will not accept returns or exchanges due to sizing issues.
        </p>

        <h3>Contact Us</h3>
        <p>
          If you have any questions regarding your order before placing it, we strongly encourage you to reach out to our support team so you can purchase with total confidence.
        </p>
        <ul>
          <li>Email: <a href="mailto:care@auraeawadh.in">care@auraeawadh.in</a></li>
          <li>Phone: <a href="tel:+917041424387">+91 70414 24387</a></li>
        </ul>
      </div>
    </div>
  );
}
