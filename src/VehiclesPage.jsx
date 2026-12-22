import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCars } from "./context/CarsContext";
import "./index.css";

const formatPrice = (price) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

const formatMileage = (mileage) =>
  new Intl.NumberFormat("de-DE").format(mileage) + " km";

function VehiclesPage() {
  const { cars } = useCars();
    const navigate = useNavigate();

const goToContact = () => {
  navigate("/");
  setTimeout(() => {
    document.getElementById("contact")?.scrollIntoView({
      behavior: "smooth",
    });
  }, 300);
};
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
      <header className="header vehicles-header">
        <Link to="/" className="logo">
          <img
            src="/fortuna-cars-logo.png"
            alt="Fortuna Cars"
            className="logo-image"
          />
        </Link>

        <nav className="navigation">
          <Link to="/">Početna</Link>
          <Link to="/vozila">Naša vozila</Link>
          <a href="/#about">O nama</a>
          <a href="/#contact" onClick={(e) => {
  e.preventDefault();
  goToContact();
}}>
  Kontakt
</a>
        </nav>

        <button
  type="button"
  className="header-button"
  onClick={goToContact}
>
  KONTAKT
</button>
      </header>

      <main>
        <section className="vehicles" id="vehicles">
          <div className="section-heading">
            <div>
              <p className="eyebrow">FORTUNA CARS</p>
              <h2>
                Naša kompletna <span>ponuda.</span>
              </h2>
              <p>
                Istražite sva dostupna vozila i pronađite
                automobil koji odgovara vašim potrebama.
              </p>
            </div>

            <span className="vehicle-count">
              {filteredCars.length} VOZILA
            </span>
          </div>

          <div className="filters">
            <div className="filter-group search-group">
              <label htmlFor="car-search">Pretraga</label>
              <input
                id="car-search"
                type="text"
                placeholder="Marka ili model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="brand-filter">Marka</label>
              <select
                id="brand-filter"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                <option value="">Sve marke</option>
                <option value="Mercedes-Benz">Mercedes-Benz</option>
                <option value="BMW">BMW</option>
                <option value="Porsche">Porsche</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="fuel-filter">Gorivo</label>
              <select
                id="fuel-filter"
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
              >
                <option value="">Sva goriva</option>
                <option value="Dizel">Dizel</option>
                <option value="Benzin">Benzin</option>
                <option value="Hibrid">Hibrid</option>
                <option value="Električni">Električni</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="transmission-filter">Menjač</label>
              <select
                id="transmission-filter"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
              >
                <option value="">Svi menjači</option>
                <option value="Automatik">Automatik</option>
                <option value="Manuelni">Manuelni</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="min-price">Cena od (€)</label>
              <input
                id="min-price"
                type="number"
                min="0"
                placeholder="Min. cena"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="max-price">Cena do (€)</label>
              <input
                id="max-price"
                type="number"
                min="0"
                placeholder="Max. cena"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <button
              className="reset-filters"
              type="button"
              onClick={resetFilters}
            >
              RESETUJ FILTERE ↺
            </button>
          </div>

          <div className="car-grid">
            {filteredCars.length > 0 ? (
              filteredCars.map((car) => (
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
              ))
            ) : (
              <div className="no-cars">
                <h3>Nema pronađenih vozila.</h3>
                <p>
                  Pokušajte da promenite kriterijume pretrage.
                </p>
                <button
                  type="button"
                  className="reset-filters"
                  onClick={resetFilters}
                >
                  PRIKAŽI SVA VOZILA
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="logo">
          <img
            src="/fortuna-cars-logo.png"
            alt="Fortuna Cars"
            className="logo-image"
          />
        </Link>
        <p>© 2026 Fortuna Cars. Sva prava zadržana.</p>
      </footer>
    </div>
  );
}

export default VehiclesPage;
