import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCars } from "../context/CarsContext";
import CarForm from "./CarForm";

const formatPrice = (price) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

const formatMileage = (mileage) =>
  new Intl.NumberFormat("de-DE").format(mileage) + " km";

function Admin() {
  const { cars, deleteCar, toggleFeatured } = useCars();
  const { signOut } = useAuth();
const navigate = useNavigate();

const handleLogout = async () => {
  try {
    await signOut();
    navigate("/login", { replace: true });
  } catch (error) {
    alert("Došlo je do greške prilikom odjavljivanja.");
  }
};
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [carToEdit, setCarToEdit] = useState(null);

  const filteredCars = cars.filter((car) =>
    `${car.brand} ${car.model}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleDelete = (id, brand, model) => {
    const confirmed = window.confirm(
      `Da li sigurno želite da obrišete vozilo ${brand} ${model}?`
    );

    if (confirmed) {
      deleteCar(id);
    }
  };

  return (
    <main className="admin-page">
        {showForm && (
  <CarForm
    carToEdit={carToEdit}
    onClose={() => {
      setShowForm(false);
      setCarToEdit(null);
    }}
  />
)}
      <header className="admin-header">
        <div>
          <img
      src="/fortuna-cars-logo.png"
      alt="Fortuna Cars"
      className="admin-logo"
    />
          <h1>Administracija<span>.</span></h1>
          <p>Upravljajte ponudom svojih vozila.</p>
        </div>

        <Link to="/" className="admin-back-link">
          ← NAZAD NA SAJT
        </Link>
      </header>

      <section className="admin-stats">
        <article className="admin-stat-card">
          <span>UKUPNO VOZILA</span>
          <strong>{cars.length}</strong>
          <p>Vozila u katalogu</p>
        </article>

        <article className="admin-stat-card">
          <span>UKUPNA VREDNOST PONUDE</span>
          <strong>
            {formatPrice(
              cars.reduce((total, car) => total + Number(car.price), 0)
            )}
          </strong>
          <p>Zbir cena svih vozila</p>
        </article>

        <article className="admin-stat-card">
          <span>PROSEČNA CENA</span>
          <strong>
            {cars.length > 0
              ? formatPrice(
                  Math.round(
                    cars.reduce(
                      (total, car) => total + Number(car.price),
                      0
                    ) / cars.length
                  )
                )
              : "0 €"}
          </strong>
          <p>Prosečna cena vozila</p>
        </article>
      </section>

      <section className="admin-vehicles">
        <div className="admin-section-heading">
          <div>
            <p className="eyebrow">PREGLED PONUDE</p>
            <h2>Vaša vozila</h2>
          </div>

          <button
            type="button"
            className="admin-add-button"
            onClick={() => setShowForm(true)}
          >
            + DODAJ VOZILO
          </button>
        </div>

        <div className="admin-search">
          <input
            type="text"
            placeholder="Pretražite marku ili model..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>VOZILO</th>
                <th>GODIŠTE</th>
                <th>KILOMETRAŽA</th>
                <th>CENA</th>
                <th>GORIVO</th>
                <th>POČETNA</th>
                <th>AKCIJE</th>
              </tr>
            </thead>

            <tbody>
              {filteredCars.map((car) => (
                <tr key={car.id}>
                  <td>
                    <div className="admin-car-name">
                      <img
                        src={car.images?.[0]}
                        alt={`${car.brand} ${car.model}`}
                      />
                      <div>
                        <strong>{car.brand}</strong>
                        <span>{car.model}</span>
                      </div>
                    </div>
                  </td>

                  <td>{car.year}</td>
                  <td>{formatMileage(car.mileage)}</td>
                  <td className="admin-price">
                    {formatPrice(car.price)}
                  </td>
                  <td>{car.fuel}</td>

<td>
  <button
    type="button"
    className={`featured-button ${car.featured ? "active" : ""}`}
    onClick={() => toggleFeatured(car.id)}
  >
    {car.featured ? "✓ IZDVOJENO" : "+ IZDVOJI"}
  </button>
</td>

<td>
  <div className="admin-actions">
    <button
  type="button"
  className="admin-edit-button"
  onClick={() => {
    setCarToEdit(car);
    setShowForm(true);
  }}
>
  IZMENI
</button>
                      <button
  type="button"
  className="admin-delete-button"
  onClick={() =>
    handleDelete(car.id, car.brand, car.model)
  }
>
  <span>×</span> OBRIŠI
</button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCars.length === 0 && (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    Nema pronađenih vozila.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <div className="admin-logout-wrapper">
  <button
    type="button"
    className="admin-logout-button"
    onClick={handleLogout}
  >
    ODJAVI SE <span>→</span>
  </button>
</div>
    </main>
  );
}

export default Admin;
