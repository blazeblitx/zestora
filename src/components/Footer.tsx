import { CREATOR, EMAIL } from "@/catalogue";
export default function Footer() {
  return (
    <footer id="contact">
      <div>
        <a className="brand" href="/#top">
          Zestora
        </a>
        <p>
          A personal project by{" "}
          <span className="whitespace-nowrap">{CREATOR}</span>
          <br />
          Hyderabad, Telangana, India
        </p>
      </div>
      <div>
        <h2>Say hello.</h2>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </div>
      <div className="fine">
        <span>
          Illustrative pricing. Enquiries open your email app. No orders or
          payments are processed.
        </span>
        <a href="/#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
