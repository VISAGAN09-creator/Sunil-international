import { Link } from "react-router-dom";

interface ContactCTAProps {
  title?: string;
  description?: string;
}

const ContactCTA = ({
  title = "Discuss your storage requirements",
  description = "Share the goods, space and storage period you have in mind.",
}: ContactCTAProps) => (
  <section className="section contact-cta" aria-labelledby="contact-cta-title">
    <div className="wrap contact-cta__inner">
      <div>
        <h2 id="contact-cta-title">{title}</h2>
        <p>{description}</p>
      </div>
      <Link className="btn btn--primary" to="/contact">Enquire about storage</Link>
    </div>
  </section>
);

export default ContactCTA;
