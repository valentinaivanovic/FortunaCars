
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCars } from "./context/CarsContext";

const formatPrice = (price) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

const specifications = [
  { label: "Godište", key: "year" },
  { label: "Kilometraža", key: "mileage", suffix: " km" },
  { label: "Gorivo", key: "fuel" },
  { label: "Menjač", key: "transmission" },
  { label: "Snaga motora", key: "power" },
  { label: "Zapremina", key: "engine", suffix: " l" },
  { label: "Pogon", key: "drive" },
  { label: "Boja", key: "color" },
  { label: "Broj vrata", key: "doors" },
  { label: "Broj sedišta", key: "seats" },
];

function CarDetails() {
    const { cars } = useCars();
  const { slug } = useParams();
  const car = cars.find((item) => item.slug === slug);
  const [activeImage, setActiveImage] = useState(0);

  if (!car) {
    return (
      <section className="car-not-found">
        <h1>Vozilo nije pronađeno.</h1>
        <p>Automobil koji tražite trenutno nije dostupan.</p>
        <Link to="/" className="gold-button">
          NAZAD NA POČETNU
        </Link>
      </section>
    );
  }

  return (
    <main className="car-details-page">
        <div className="details-page-logo">
  <Link to="/">
    <img src="/fortuna-cars-logo.png" alt="Fortuna Cars" />
  </Link>
</div>
      <div className="details-breadcrumb">
        <Link to="/">Početna</Link>
        <span>/</span>
        <Link to="/#vehicles">Naša vozila</Link>
        <span>/</span>
        <span>{car.brand} {car.model}</span>
      </div>

      <div className="details-heading">
        <div>
          <p className="eyebrow">{car.brand}</p>
          <h1>{car.model}</h1>
          <p className="details-subtitle">
            {car.year}. godište · {car.mileage.toLocaleString("de-DE")} km
          </p>
        </div>

        <div className="details-price">
          <span>CENA VOZILA</span>
          <strong>{formatPrice(car.price)}</strong>
        </div>
      </div>

      <section className="details-layout">
        <div className="details-gallery">
          <div className="main-car-image">
            <img
              src={car.images[activeImage]}
              alt={`${car.brand} ${car.model}`}
            />
          </div>

          <div className="gallery-thumbnails">
            {car.images.map((image, index) => (
              <button
                type="button"
                key={image}
                className={activeImage === index ? "active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`Prikaži fotografiju ${index + 1}`}
              >
                <img src={image} alt="" />
              </button>
            ))}
          </div>
        </div>

        <aside className="details-sidebar">
          <p className="eyebrow">OSNOVNE INFORMACIJE</p>
          <h2>Specifikacije vozila</h2>

          <div className="specification-list">
            {specifications.map((spec) => (
              <div className="specification-row" key={spec.key}>
                <span>{spec.label}</span>
                <strong>
                  {car[spec.key]}
                  {spec.suffix || ""}
                </strong>
              </div>
            ))}
          </div>

          <a href="tel:+381638915577" className="details-contact-button">
  POZOVITE NAS <span>→</span>
</a>

          <a
  href={`mailto:fortunakompani@gmail.com?subject=${encodeURIComponent(
    `Upit za vozilo: ${car.brand} ${car.model}`
  )}&body=${encodeURIComponent(
    `Poštovani,\n\nZainteresovan/a sam za vozilo ${car.brand} ${car.model}, ${car.year}. godište.\n\nMolim vas za više informacija.\n\nSrdačan pozdrav.`
  )}`}
  className="details-email-button"
>
  POŠALJITE UPIT
</a>
        </aside>
      </section>

      <section className="car-description">
        <p className="eyebrow">FORTUNA CARS</p>
        <h2>O ovom <span>vozilu.</span></h2>
        <p>{car.description}</p>
      </section>

      <div className="back-to-catalog">
        <Link to="/#vehicles">← NAZAD NA PONUDU</Link>
      </div>
    </main>
  );
}

export default CarDetails;
