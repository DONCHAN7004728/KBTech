import PageHeader from "../components/PageHeader.jsx";
import ContactForm from "../components/ContactForm.jsx";

export default function Contact() {
  return (
    <>
      <PageHeader eyebrow="Contact us" title="Let's talk about" accent="understanding.">
        Yes, KBTech fish doctors are available to guide you on fish-health concerns and aquafarm management. They can
        help you understand the issue and consider informed next steps for healthier stock; farm results are not
        guaranteed. To request direct help or contact Arindam Mondal, submit this form with a valid email address and
        describe your concern. For partnership enquiries, add your phone number and our team will call within 24 hours.
      </PageHeader>
      <section className="bg-cream py-20 text-ink md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
