
import { createContext, useContext, useEffect, useState } from "react";
import initialCars from "../cars";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";

const CarsContext = createContext(null);

const getStoragePath = (imageUrl) => {
  const marker = "/storage/v1/object/public/car-images/";

  if (!imageUrl || !imageUrl.includes(marker)) {
    return null;
  }

  try {
    return decodeURIComponent(
      imageUrl.split(marker)[1].split("?")[0]
    );
  } catch {
    return null;
  }
};

export function CarsProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    const loadCars = async () => {
      setLoading(true);

      try {
        const { data, error } = await supabase
          .from("cars")
          .select("id, data")
          .order("created_at", { ascending: true });

        if (error) throw error;

        let loadedCars = data.map((row) => row.data);

        if (loadedCars.length === 0 && user) {
          const savedCars = localStorage.getItem("fortuna-cars");
          const carsToMigrate = savedCars
            ? JSON.parse(savedCars)
            : initialCars;

          if (carsToMigrate.length > 0) {
            const { error: insertError } = await supabase
              .from("cars")
              .insert(
                carsToMigrate.map((car) => ({
                  id: car.id,
                  data: car,
                }))
              );

            if (insertError) throw insertError;

            loadedCars = carsToMigrate;
          }
        }

        if (active) {
          setCars(loadedCars);
        }
      } catch (error) {
        console.error("Greška pri učitavanju vozila:", error);
        alert("Došlo je do greške pri učitavanju vozila.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCars();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  // Briše samo fotografije koje više ne koristi nijedno vozilo
  const removeUnusedImages = async (imageUrls, excludedCarId) => {
    const paths = [...new Set(
      imageUrls.map(getStoragePath).filter(Boolean)
    )];

    if (paths.length === 0) return;

    try {
      const { data, error } = await supabase
        .from("cars")
        .select("id, data")
        .neq("id", excludedCarId);

      if (error) throw error;

      const usedImages = new Set(
        data.flatMap((row) => row.data.images || [])
      );

      const pathsToDelete = imageUrls
        .filter((url) => !usedImages.has(url))
        .map(getStoragePath)
        .filter(Boolean);

      const uniquePaths = [...new Set(pathsToDelete)];

      if (uniquePaths.length === 0) return;

      const { error: storageError } = await supabase.storage
        .from("car-images")
        .remove(uniquePaths);

      if (storageError) throw storageError;
    } catch (error) {
      console.error("Greška pri brisanju fotografija:", error);
    }
  };

  const addCar = async (car) => {
    const newCar = {
      ...car,
      id: Date.now(),
      featured: false,
    };

    const { error } = await supabase
      .from("cars")
      .insert({
        id: newCar.id,
        data: newCar,
      });

    if (error) {
      console.error("Greška pri dodavanju vozila:", error);
      alert("Vozilo nije sačuvano. Pokušajte ponovo.");
      return false;
    }

    setCars((previousCars) => [...previousCars, newCar]);

    return true;
  };

  const updateCar = async (updatedCar) => {
    const oldCar = cars.find((car) => car.id === updatedCar.id);

    const { error } = await supabase
      .from("cars")
      .update({ data: updatedCar })
      .eq("id", updatedCar.id);

    if (error) {
      console.error("Greška pri izmeni vozila:", error);
      alert("Izmena vozila nije sačuvana.");
      return false;
    }

    setCars((previousCars) =>
      previousCars.map((car) =>
        car.id === updatedCar.id ? updatedCar : car
      )
    );

    if (oldCar) {
      const removedImages = (oldCar.images || []).filter(
        (image) => !(updatedCar.images || []).includes(image)
      );

      await removeUnusedImages(removedImages, updatedCar.id);
    }

    return true;
  };

  const deleteCar = async (id) => {
    const selectedCar = cars.find((car) => car.id === id);

    const { error } = await supabase
      .from("cars")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Greška pri brisanju vozila:", error);
      alert("Vozilo nije obrisano.");
      return false;
    }

    setCars((previousCars) =>
      previousCars.filter((car) => car.id !== id)
    );

    if (selectedCar) {
      await removeUnusedImages(selectedCar.images || [], id);
    }

    return true;
  };

  const toggleFeatured = async (id) => {
    const selectedCar = cars.find((car) => car.id === id);

    if (!selectedCar) return;

    if (!selectedCar.featured) {
      const featuredCount = cars.filter(
        (car) => car.featured
      ).length;

      if (featuredCount >= 3) {
        alert("Možete izdvojiti najviše 3 vozila.");
        return;
      }
    }

    const updatedCar = {
      ...selectedCar,
      featured: !selectedCar.featured,
    };

    const { error } = await supabase
      .from("cars")
      .update({ data: updatedCar })
      .eq("id", id);

    if (error) {
      console.error("Greška pri izmeni izdvojenog vozila:", error);
      alert("Promena nije sačuvana.");
      return;
    }

    setCars((previousCars) =>
      previousCars.map((car) =>
        car.id === id ? updatedCar : car
      )
    );
  };

  return (
    <CarsContext.Provider
      value={{
        cars,
        loading,
        addCar,
        updateCar,
        deleteCar,
        toggleFeatured,
      }}
    >
      {children}
    </CarsContext.Provider>
  );
}

export function useCars() {
  const context = useContext(CarsContext);

  if (!context) {
    throw new Error("useCars mora biti korišćen unutar CarsProvider.");
  }

  return context;
}

