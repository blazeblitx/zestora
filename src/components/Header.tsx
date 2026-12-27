import { EMAIL } from "@/catalogue";
import ZestoraLogo from "./ZestoraLogo";

export default function Header() {
  return (
    <header className="mast" id="top">
      <a className="mast-logo" href="/#top" aria-label="Zestora home">
        <ZestoraLogo />
      </a>
      <nav aria-label="Main">
        <a href="/#flavours">Flavours</a>
        <a href="/#story">Our story</a>
        <a href="/#contact">Contact</a>
      </nav>
      <a className="enquire" href={`mailto:${EMAIL}?subject=Zestora%20enquiry`}>
        Enquire <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
