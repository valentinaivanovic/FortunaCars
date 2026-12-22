
import { useEffect, useState } from "react";
import { useCars } from "../context/CarsContext";
import { supabase } from "../lib/supabase";

const initialForm = {
  brand: "",
  model: "",
  year: "",
  mileage: "",
  fuel: "Dizel",
  transmission: "Automatik",
  price: "",
  power: "",
  engine: "",
  drive: "Prednji pogon",
  color: "",
  doors: "5",
  seats: "5",
  description: "",
  images: [],
};

function CarForm({ onClose, carToEdit }) {
  const { addCar, updateCar } = useCars();

  const [form, setForm] = useState(() => {
    if (!carToEdit) return initialForm;

    return {
      ...carToEdit,
      year: String(carToEdit.year),
      mileage: String(carToEdit.mileage),
      price: String(carToEdit.price),
      doors: String(carToEdit.doors),
      seats: String(carToEdit.seats),
      images: carToEdit.images?.length ? carToEdit.images : [],
    };
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isEditing = Boolean(carToEdit);

  const previewUrls = selectedFiles.map((file) => ({
    name: file.name,
    url: URL.createObjectURL(file),
  }));

  useEffect(() => {
    return () => {
      previewUrls.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [selectedFiles]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);

    setSelectedFiles((previous) => [...previous, ...files]);

    event.target.value = "";
  };

  const handleDrop = (event) => {
  event.preventDefault();
  setIsDragging(false);

  const files = Array.from(event.dataTransfer.files || []).filter(
    (file) => file.type.startsWith("image/")
  );

  setSelectedFiles((previous) => [...previous, ...files]);
};

const handleDragOver = (event) => {
  event.preventDefault();
  setIsDragging(true);
};

const handleDragLeave = (event) => {
  event.preventDefault();
  setIsDragging(false);
};

  const removeExistingImage = (index) => {
    setForm((previous) => ({
      ...previous,
      images: previous.images.filter((_, i) => i !== index),
    }));
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const uploadImages = async () => {
    const uploadedImages = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
      const filePath = `${Date.now()}-${i}-${safeName}`;

      const { error } = await supabase.storage
        .from("car-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("car-images")
        .getPublicUrl(filePath);

      uploadedImages.push(data.publicUrl);
    }

    return uploadedImages;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.images.length === 0 && selectedFiles.length === 0) {
      alert("Dodajte najmanje jednu fotografiju.");
      return;
    }

    setSaving(true);

    try {
      const uploadedImages = await uploadImages();

      const images = [...form.images, ...uploadedImages];

      const brand = form.brand.trim();
      const model = form.model.trim();

      const slug = `${brand}-${model}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const carData = {
        ...form,
        brand,
        model,
        year: Number(form.year),
        mileage: Number(form.mileage),
        price: Number(form.price),
        doors: Number(form.doors),
        seats: Number(form.seats),
        images,
      };

      let success;

      if (isEditing) {
        success = await updateCar({
          ...carData,
          id: carToEdit.id,
          slug: carToEdit.slug,
          featured: carToEdit.featured ?? false,
        });
      } else {
        success = await addCar({
          ...carData,
          slug: `${slug}-${Date.now()}`,
        });
      }

      if (success === false) {
        return;
      }

      alert(
        isEditing
          ? "Podaci o vozilu su uspešno izmenjeni!"
          : "Vozilo je uspešno dodato!"
      );

      onClose();
    } catch (error) {
      console.error("Greška pri čuvanju fotografija:", error);
      alert("Došlo je do greške pri slanju fotografija. Pokušajte ponovo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="car-form-overlay">
      <section className="car-form">
        <div className="car-form-heading">
          <div>
            <p className="eyebrow">FORTUNA CARS</p>
            <h2>
              {isEditing ? "Izmena vozila" : "Dodavanje vozila"}
              <span>.</span>
            </h2>
            <p>
              {isEditing
                ? "Izmenite podatke o odabranom automobilu."
                : "Unesite podatke o novom automobilu."}
            </p>
          </div>

          <button
            type="button"
            className="car-form-close"
            onClick={onClose}
            aria-label="Zatvori formu"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="car-form-grid">
            <label>
              Marka
              <input name="brand" value={form.brand} onChange={handleChange} required />
            </label>

            <label>
              Model
              <input name="model" value={form.model} onChange={handleChange} required />
            </label>

            <label>
              Godište
              <input name="year" type="number" min="1900" max="2099" value={form.year} onChange={handleChange} required />
            </label>

            <label>
              Cena (€)
              <input name="price" type="number" min="1" value={form.price} onChange={handleChange} required />
            </label>

            <label>
              Kilometraža
              <input name="mileage" type="number" min="0" value={form.mileage} onChange={handleChange} required />
            </label>

            <label>
              Gorivo
              <select name="fuel" value={form.fuel} onChange={handleChange}>
                <option>Dizel</option>
                <option>Benzin</option>
                <option>Hibrid</option>
                <option>Električni</option>
                <option>Plin</option>
              </select>
            </label>

            <label>
              Menjač
              <select name="transmission" value={form.transmission} onChange={handleChange}>
                <option>Automatik</option>
                <option>Manuelni</option>
              </select>
            </label>

            <label>
              Snaga motora
              <input name="power" placeholder="npr. 150 KS" value={form.power} onChange={handleChange} required />
            </label>

            <label>
              Zapremina motora
              <input name="engine" placeholder="npr. 2.0" value={form.engine} onChange={handleChange} required />
            </label>

            <label>
              Pogon
              <select name="drive" value={form.drive} onChange={handleChange}>
                <option>Prednji pogon</option>
                <option>Zadnji pogon</option>
                <option>4x4</option>
              </select>
            </label>

            <label>
              Boja
              <input name="color" value={form.color} onChange={handleChange} required />
            </label>

            <label>
              Broj vrata
              <input name="doors" type="number" min="2" max="6" value={form.doors} onChange={handleChange} required />
            </label>

            <label>
              Broj sedišta
              <input name="seats" type="number" min="1" max="9" value={form.seats} onChange={handleChange} required />
            </label>
          </div>

          <label className="car-form-full">
            Opis vozila
            <textarea name="description" rows="4" value={form.description} onChange={handleChange} required />
          </label>

          
<div className="car-form-images">
  <div className="car-form-images-heading">
    <div>
      <h3>Fotografije vozila</h3>
      <p>Dodajte fotografije koje najbolje predstavljaju automobil.</p>
    </div>
    <span className="car-form-image-count">
      {form.images.length + selectedFiles.length} fotografija
    </span>
  </div>

  <label
    className={`car-image-dropzone ${isDragging ? "dragging" : ""}`}
    onDragOver={handleDragOver}
    onDragLeave={handleDragLeave}
    onDrop={handleDrop}
  >
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={handleFileChange}
    />

    <div className="car-image-upload-icon">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </div>

    <strong>Prevucite fotografije ovde</strong>
    <span>ili kliknite da izaberete sa računara</span>
    <small>Podržani su JPG, PNG i WEBP formati</small>

    <span className="car-image-upload-button">
      IZABERITE FOTOGRAFIJE
    </span>
  </label>

  {form.images.length > 0 && (
    <div className="car-form-image-section">
      <h4>Postojeće fotografije</h4>

      <div className="car-form-image-preview">
        {form.images.map((image, index) => (
          <div className="car-image-card" key={`${image}-${index}`}>
            <img src={image} alt={`Fotografija ${index + 1}`} />

            <button
              type="button"
              className="car-image-remove"
              onClick={() => removeExistingImage(index)}
              aria-label="Ukloni fotografiju"
            >
              ×
            </button>

            <span className="car-image-number">
              {index + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  )}

  {previewUrls.length > 0 && (
    <div className="car-form-image-section">
      <h4>Nove fotografije</h4>

      <div className="car-form-image-preview">
        {previewUrls.map((preview, index) => (
          <div className="car-image-card" key={`${preview.name}-${index}`}>
            <img src={preview.url} alt={preview.name} />

            <button
              type="button"
              className="car-image-remove"
              onClick={() => removeSelectedFile(index)}
              aria-label="Ukloni fotografiju"
            >
              ×
            </button>

            <span className="car-image-new-label">NOVA</span>
          </div>
        ))}
      </div>
    </div>
  )}
</div>


          <div className="car-form-actions">
            <button type="button" className="car-form-cancel" onClick={onClose}>
              ODUSTANI
            </button>

            <button
              type="submit"
              className="car-form-submit"
              disabled={saving}
            >
              {saving
                ? "ČUVANJE..."
                : isEditing
                  ? "SAČUVAJ IZMENE"
                  : "SAČUVAJ VOZILO"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CarForm;
