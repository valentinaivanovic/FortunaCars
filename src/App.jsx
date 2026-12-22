import { Routes, Route, Link, Navigate } from "react-router-dom";
import { useCars } from "./context/CarsContext";
import CarDetails from "./CarDetails";
import Admin from "./admin/Admin";
import VehiclesPage from "./VehiclesPage";
import { useState } from "react";
import "./index.css";
import Login from "./Login";
import { useAuth } from "./context/AuthContext";
import emailjs from "@emailjs/browser";

const formatPrice = (price) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

const formatMileage = (mileage) =>
  new Intl.NumberFormat("de-DE").format(mileage) + " km";

function HomePage() {
  const { cars } = useCars();
  const [contactStatus, setContactStatus] = useState("");

const handleContactSubmit = async (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  setContactStatus("sending");

  try {
    await emailjs.sendForm(
      "service_8hje49h",
      "template_tm38box",
      form,
      "dngBp_Wp_abMf-6GQ"
    );

    form.reset();
    setContactStatus("success");
  } catch (error) {
    console.error("Greška prilikom slanja:", error);
    setContactStatus("error");
  }
};
  const featuredCars = cars.filter((car) => car.featured);
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const filteredCars = cars.filter((car) => {
    const searchMatch =
      `${car.brand} ${car.model}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const brandMatch = !brand || car.brand === brand;
    const fuelMatch = !fuel || car.fuel === fuel;
    const transmissionMatch =
      !transmission || car.transmission === transmission;

    const minPriceMatch =
      minPrice === "" || car.price >= Number(minPrice);

    const maxPriceMatch =
      maxPrice === "" || car.price <= Number(maxPrice);

    return (
      searchMatch &&
      brandMatch &&
      fuelMatch &&
      transmissionMatch &&
      minPriceMatch &&
      maxPriceMatch
    );
  });


  const resetFilters = () => {
    setSearch("");
    setBrand("");
    setFuel("");
    setTransmission("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className="website">
      <header className="header">
        

        <nav className="navigation">
          <a href="#home">Početna</a>
          <a href="#vehicles">Naša vozila</a>
          <a href="#about">O nama</a>
          <a href="#contact">Kontakt</a>
        </nav>

        <a href="#vehicles" className="header-button">
          POGLEDAJ PONUDU
        </a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <div className="hero-kicker">
              <span className="hero-kicker-line"></span>
              <p>VAŠ PARTNER ZA IZBOR AUTOMOBILA</p>
            </div>

            <h1>
              Vaš izbor.
              <br />
              <span>Naša strast.</span>
            </h1>

            <p className="hero-description">
              Otkrijte pažljivo odabranu ponudu automobila
              koji spajaju kvalitet, eleganciju i pouzdanost.
            </p>

            <a href="#vehicles" className="gold-button">
              ISTRAŽITE PONUDU <span>→</span>
            </a>
          </div>

          <div className="hero-bottom">
            <span>IZABRANA VOZILA. BESKOMPROMISAN KVALITET.</span>
            <span>FORTUNA CARS © 2026</span>
          </div>
        </section>

        <section className="intro" id="about">
          <p className="eyebrow">FORTUNA CARS EXPERIENCE</p>

          <h2>
            Više od automobila.
            <br />
            <span>Iskustvo koje traje.</span>
          </h2>

          <p>
            Verujemo da izbor automobila predstavlja više od
            kupovine. Zato vam nudimo pažljivo odabrana vozila,
            kvalitet i profesionalan pristup svakom kupcu.
          </p>
        </section>

        
{/* IZDVOJENA VOZILA */}

<section className="vehicles" id="vehicles">
  <div className="section-heading">
    <div>
      <p className="eyebrow">NAŠ IZBOR</p>
      <h2>
        Izdvajamo iz <span>ponude.</span>
      </h2>
      <p>
        Pogledajte neka od vozila iz naše pažljivo odabrane ponude.
      </p>
    </div>

    <span className="vehicle-count">
      {featuredCars.length} VOZILA
    </span>
  </div>

  <div className="car-grid">
    {featuredCars.map((car) => (
      <article className="car-card" key={car.id}>
        <div className="car-image">
          <img
            src={car.images[0]}
            alt={`${car.brand} ${car.model}`}
          />
        </div>

        <div className="car-info">
          <p className="car-brand">{car.brand}</p>
          <h3>{car.model}</h3>

          <div className="car-specs">
            <span>{car.year}. godište</span>
            <span>{formatMileage(car.mileage)}</span>
            <span>{car.fuel}</span>
            <span>{car.transmission}</span>
          </div>

          <div className="car-footer">
            <strong>{formatPrice(car.price)}</strong>
            <Link
              to={`/vozila/${car.slug}`}
              aria-label={`Detalji vozila ${car.model}`}
            >
              →
            </Link>
          </div>
        </div>
      </article>
    ))}
  </div>

  <div className="all-vehicles-button">
    <Link to="/vozila" className="gold-button">
      POGLEDAJ CELU PONUDU <span>→</span>
    </Link>
  </div>
</section>


        


<section className="contact-section" id="contact">
  <div className="contact-header">
    <p className="eyebrow">STOJIMO VAM NA RASPOLAGANJU</p>
    <h2>
      Razgovarajmo o vašem <span>sledećem automobilu.</span>
    </h2>
    <p>
      Imate pitanje ili ste zainteresovani za neko od naših vozila?
      Kontaktirajte nas. Rado ćemo vam pomoći.
    </p>
  </div>

  <div className="contact-layout">

    {/* 1. KONTAKT FORMA */}
    <div className="contact-form-card">
      <p className="eyebrow">POŠALJITE UPIT</p>
      <h3>Kako možemo da vam pomognemo?</h3>
      <p className="contact-form-description">
        Popunite formular i pošaljite nam svoju poruku.
      </p>

     <form onSubmit={handleContactSubmit}>

        <label>
          Vaše ime
          <input
            type="text"
            name="from_name"
            placeholder="Unesite ime"
            required
          />
        </label>

        <label>
          E-mail adresa
          <input
            type="email"
            name="from_email"
            placeholder="Unesite e-mail adresu"
            required
          />
        </label>

        <label>
          Broj telefona
          <input
            type="tel"
            name="phone"
            placeholder="Unesite broj telefona"
          />
        </label>

        <label>
          Vaša poruka
          <textarea
            name="message"
            rows="3"
            placeholder="Napišite svoju poruku..."
            required
          />
        </label>

        {contactStatus === "success" && (
  <p className="contact-form-status success">
    Vaša poruka je uspešno poslata! Javićemo vam se u najkraćem roku.
  </p>
)}

{contactStatus === "error" && (
  <p className="contact-form-status error">
    Došlo je do greške. Pokušajte ponovo.
  </p>
)}

<button
  type="submit"
  className="contact-submit"
  disabled={contactStatus === "sending"}
>
  {contactStatus === "sending" ? "SLANJE..." : "POŠALJITE UPIT"}
  <span>→</span>
</button>
      </form>
    </div>

    {/* 2. GOOGLE MAPA */}
    <div className="contact-map">
      <div className="contact-map-heading">
        <div>
          <p className="eyebrow">POSETITE NAS</p>
          <h3>Pronađite nas u Valjevu.</h3>
        </div>
      </div>

      <iframe
        title="Fortuna Cars lokacija - Valjevo"
        src="https://maps.google.com/maps?q=Kara%C4%91or%C4%91eva%202%2C%20Valjevo%2C%20Srbija&t=&z=15&ie=UTF8&iwloc=&output=embed"
        width="100%"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>

    {/* 3. RADNO VREME */}
    <div className="contact-hours">
      <div className="contact-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 7v5l3 2"/>
        </svg>
      </div>

      <div className="contact-card-content">
        <p className="contact-info-label">RADNO VREME</p>
        <h3>08:00 – 16:00</h3>
        <p>Ponedeljak – subota</p>
        <p className="contact-closed">Nedelja – ne radimo</p>
      </div>
    </div>

    {/* 4. KONTAKT */}
    <div className="contact-links">
      <div className="contact-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2
            19.79 19.79 0 0 1-8.63-3.07
            19.5 19.5 0 0 1-6-6
            19.79 19.79 0 0 1-3.07-8.67
            A2 2 0 0 1 4.11 2h3
            a2 2 0 0 1 2 1.72
            c.12.96.35 1.9.69 2.8
            a2 2 0 0 1-.45 2.11L8.08 9.91
            a16 16 0 0 0 6 6l1.27-1.27
            a2 2 0 0 1 2.11-.45
            c.9.34 1.84.57 2.8.69
            A2 2 0 0 1 22 16.92z"/>
        </svg>
      </div>

      <div className="contact-card-content">
        <p className="contact-info-label">KONTAKT</p>
        <h3>Stupite u kontakt sa nama.</h3>

        <div className="contact-social">
  <a
    href="tel:+381638915577"
    aria-label="Pozovite nas"
    title="Pozovite nas"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2
        19.79 19.79 0 0 1-8.63-3.07
        19.5 19.5 0 0 1-6-6
        19.79 19.79 0 0 1-3.07-8.67
        A2 2 0 0 1 4.11 2h3
        a2 2 0 0 1 2 1.72
        c.12.96.35 1.9.69 2.8
        a2 2 0 0 1-.45 2.11L8.08 9.91
        a16 16 0 0 0 6 6l1.27-1.27
        a2 2 0 0 1 2.11-.45
        c.9.34 1.84.57 2.8.69
        A2 2 0 0 1 22 16.92z"/>
    </svg>
  </a>

  <a
    href="mailto:fortunakompani@gmail.com"
    aria-label="Pošaljite e-mail"
    title="Pošaljite e-mail"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="m22 7-10 7L2 7"/>
    </svg>
  </a>
</div>
      </div>
    </div>

  </div>
</section>



      </main>

      <footer className="footer">
        <a href="#home" className="logo">
          <img
            src="/fortuna-cars-logo.png"
            alt="Fortuna Cars"
            className="logo-image"
          />
        </a>
        <p>© 2026 Fortuna Cars. Sva prava zadržana.</p>
        <Link to="/admin" className="admin-footer-link">
  ADMINISTRACIJA →
</Link>
      </footer>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Provera prijave...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<Login />} />

      <Route path="/vozila" element={<VehiclesPage />} />

      <Route path="/vozila/:slug" element={<CarDetails />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
