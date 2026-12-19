const ADDRESS = 'Vishal Enterprise, W-35, Zone 14, MR-4 Rd, S.B.I Chowk, Vikas Nagar, Jabalpur, Madhya Pradesh 482002'
const q = encodeURIComponent(ADDRESS)

export function Footer() {
  return (
    <footer className="foot-wrap">
      <div className="foot-map">
        <iframe
          title="Vishal Enterprise on Google Maps"
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="foot-info">
        <b className="foot-brand">VISHAL ENTERPRISE</b>
        <p>Interior design materials, wholesale &amp; retail</p>
        <address>
          W-35, Zone 14, MR-4 Rd, S.B.I Chowk,
          <br />
          Vikas Nagar, Jabalpur, Madhya Pradesh 482002
        </address>
        <p>
          <a href="tel:+918602246687">+91 8602246687</a>
          <br />
          <a href="mailto:info@vishalenterprise.in">info@vishalenterprise.in</a>
          <br />
          Mon–Sat: 9am – 7pm
        </p>
        <a
          className="foot-dir"
          href={`https://www.google.com/maps/search/?api=1&query=${q}`}
          target="_blank"
          rel="noopener"
        >
          Open in Google Maps ↗
        </a>
      </div>
    </footer>
  )
}
