import PageHeader from "../components/PageHeader.jsx";
import ContactForm from "../components/ContactForm.jsx";

export default function Contact() {
  return (
    <>
      <PageHeader eyebrow="Contact us" title="Let's talk about" accent="understanding.">
        Ask our fish-health team about practical guidance for healthier stock and better-informed farm decisions. To
        contact Arindam Mondal, submit this form with a valid email address and mention his name. For partnership
        enquiries, add your phone number and our team will call within 24 hours.
      </PageHeader>
      <section className="bg-cream py-20 text-ink md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
