import { Reveal } from "@/components/motion/Reveal";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSiteSettings } from "@/lib/content";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 pt-28 md:grid-cols-2 md:px-8 md:pt-36">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Contact</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl">Let&apos;s talk light.</h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          Tell us about your session, campaign, or wedding day. We usually reply within one
          business day.
        </p>
        <ContactDetails
          email={settings.email}
          phone={settings.phone}
          address={settings.address}
        />
      </Reveal>
      <Reveal delay={0.1}>
        <ContactForm />
      </Reveal>
    </div>
  );
}
