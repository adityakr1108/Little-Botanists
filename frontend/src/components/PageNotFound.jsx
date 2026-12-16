import { Link } from "react-router-dom";
import { Brand } from "./Navbar";

export default function PageNotFound() {
  return (
    <main className="botany-missing botany-width">
      <Brand />
      <h1>This path ends here.</h1>
      <p>We couldn’t find that page.</p>
      <Link className="botany-button primary" to="/main">Back to the gardens →</Link>
    </main>
  );
}
