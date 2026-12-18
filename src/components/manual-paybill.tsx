import { config } from "@/lib/config";
import { formatKES } from "@/lib/format";
import { AskGuruButton, whatsappLink } from "./ask-guru-button";

export function ManualPaybill({ listing }: { listing?: { id: string; title: string; price: number } }) {
  const { paybillNumber, accountNumber } = config.checkout;
  const item = listing
    ? `I'm interested in ${listing.title} (${formatKES(listing.price)}). ${config.appUrl}/listings/${listing.id}`
    : "I'd like to arrange a purchase on 2ndHandGuru.";
  const message = `Hi Guru, ${item}\nI&M Bank M-Pesa PayBill: ${paybillNumber}\nAccount: ${accountNumber}\nPlease confirm availability, the total amount and delivery. I can share my payment receipt here.`;

  return (
    <section aria-label="M-Pesa PayBill payment" className="space-y-4 rounded-xl border border-brand-blue/30 bg-brand-blue-soft p-4">
      <div>
        <h2 className="font-semibold text-brand-black">Pay with M-Pesa PayBill</h2>
        <p className="mt-1 text-sm text-neutral-700">Confirm availability and delivery costs with us on WhatsApp before paying.</p>
      </div>
      <dl className="space-y-3 rounded-lg border bg-white p-3 text-sm">
        <div className="flex items-center justify-between gap-3"><dt className="text-neutral-600">Bank</dt><dd className="font-semibold">I&M Bank</dd></div>
        <div className="flex items-center justify-between gap-3"><dt className="text-neutral-600">PayBill number</dt><dd className="text-lg font-bold tracking-wide tabular-nums">{paybillNumber}</dd></div>
        <div className="flex items-center justify-between gap-3"><dt className="text-neutral-600">Account number</dt><dd className="text-lg font-bold tracking-wide tabular-nums">{accountNumber}</dd></div>
      </dl>
      <p className="text-sm text-neutral-700">Open M-Pesa, select Lipa na M-Pesa → Pay Bill, enter these details and the agreed amount. Share your M-Pesa receipt with us on WhatsApp.</p>
      <AskGuruButton href={whatsappLink(config.guruWhatsappNumber, message)} label="Continue on WhatsApp" />
      <div className="rounded-lg border border-brand-blue/20 bg-white p-3 text-sm">
        <p className="font-semibold text-brand-blue">STK Push with escrow coming soon</p>
        <p className="mt-1 text-neutral-600">PayBill payments are confirmed manually on WhatsApp.</p>
      </div>
    </section>
  );
}
