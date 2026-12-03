import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";

const NotFound = () => (
  <>
    <PageMeta title="Page Not Found | Sunil International Public Warehouse" description="The requested page could not be found." />
    <section className="section not-found"><div className="wrap">
      <span className="eyebrow">404</span>
      <h1>We couldn’t find that page.</h1>
      <p>The address may have changed or may not exist.</p>
      <Link to="/" className="btn btn--primary">Return to home</Link>
    </div></section>
  </>
);

export default NotFound;
