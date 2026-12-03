import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";

const values = ["Trust", "Integrity", "Commitment", "Safety", "Efficiency", "Customer Satisfaction"];

const About = () => (
  <>
    <PageMeta title="About Sunil International | Chennai Warehousing" description="Learn about Sunil International Public Warehouse, a Chennai warehousing partner with over 16 years of logistics experience." />
    <PageBanner title="About Sunil International" description="A dependable partner for your warehousing and logistics requirements." />
    <section className="section about-profile"><div className="wrap about-profile__grid">
      <div><span className="eyebrow">Company profile</span><h2>Over 16 years of logistics experience.</h2></div>
      <div>
        <p>Sunil International (Public Warehouse) is a Chennai-based warehousing and logistics service provider committed to reliable, efficient and cost-effective storage solutions.</p>
        <p>We understand the importance of efficient cargo handling, inventory accuracy, operational discipline and timely deliveries.</p>
        <p>Our objective is to provide dependable warehouse infrastructure and flexible logistics support that meets changing business demands. We work with importers, exporters, manufacturers, traders and logistics companies, including 3PL providers, to discuss customized warehousing solutions.</p>
      </div>
    </div></section>
    <section className="section values-section"><div className="wrap">
      <div className="section-head"><h2>Vision and mission</h2><p>Our purpose is grounded in operational excellence and customer relationships.</p></div>
      <div className="values-grid values-grid--vision">
        <article><span>Our vision</span><h3>Become a trusted partner in South India</h3><p>To become one of the most trusted and preferred warehousing and logistics partners in South India through operational excellence, customer satisfaction and continuous infrastructure development.</p></article>
        <article><span>Our mission</span><h3>Reliable, flexible warehousing</h3><p>Deliver reliable and cost-effective warehousing; maintain high standards of cargo safety and inventory management; provide flexible storage based on customer requirements; build long-term relationships through transparent practices; and continually improve operational efficiency and service quality.</p></article>
      </div>
    </div></section>
    <section className="section values-section values-section--plain"><div className="wrap">
      <div className="section-head"><h2>Core values</h2></div>
      <ul className="values-list">{values.map((value, index) => <li key={value}><span className="eyebrow">{String(index + 1).padStart(2, "0")}</span><h3>{value}</h3></li>)}</ul>
    </div></section>
    <ContactCTA title="Let’s build a better logistics partnership" description="Talk to us about your warehouse requirements." />
  </>
);

export default About;
