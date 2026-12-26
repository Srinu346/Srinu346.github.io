export function Contact() {
  return (
    <div id="contact">
      <section className="contact">
        <h2>Contact</h2>
        <p className="lead">
          Hiring, or have a project in mind? Tell me what you're building and
          I'll get back to you.
        </p>
        <div className="actions">
          <a
            className="btn primary"
            href="mailto:alsrinivas.346@gmail.com?subject=Hello%20Srinivas"
          >
            alsrinivas.346@gmail.com
          </a>
          <button
            className="btn"
            type="button"
            id="copy-email"
            data-email="alsrinivas.346@gmail.com"
          >
            Copy address
          </button>
          <a
            className="btn"
            href="Srinivas-Akella-Resume.pdf"
            target="_blank"
            rel="noopener"
          >
            R&eacute;sum&eacute;
          </a>
        </div>
        <p className="muted place">
          Based in Visakhapatnam, India. Local time{" "}
          <time id="ist-clock" dateTime="">
            --:--:--
          </time>{" "}
          IST.
        </p>
      </section>
    </div>
  );
}
