import React, { useState, useEffect } from "react";
import CarCard from "./CarCard";
import "./CarList.css";
import { getApiUrl } from "../utils/api";

const AllCarsList = ({ filters, onCarCountChange }) => {
  const [allCars, setAllCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });
  const [loadingMore, setLoadingMore] = useState(false);

  const [liveCars, setLiveCars] = useState([]);
  const [loadingLive, setLoadingLive] = useState(true);

  const fetchLiveCars = async () => {
    try {
      setLoadingLive(true);
      const response = await fetch(getApiUrl("cars/live"));
      if (response.ok) {
        const data = await response.json();
        setLiveCars(data);
      }
    } catch (error) {
      setLiveCars([]);
    } finally {
      setLoadingLive(false);
    }
  };

  const fetchAllCars = async (page = 1, includePhotos = false) => {
    try {
      const response = await fetch(
        getApiUrl(`cars?page=${page}&limit=50&includePhotos=${includePhotos}`)
      );

      if (response.ok) {
        const data = await response.json();

        if (page === 1) {
          setAllCars(data.cars || []);
          setFilteredCars(data.cars || []);
        } else {
          setAllCars((prev) => [...prev, ...(data.cars || [])]);
          setFilteredCars((prev) => [...prev, ...(data.cars || [])]);
        }

        setPagination(
          data.pagination || {
            page: 1,
            limit: 50,
            total: data.cars?.length || 0,
            totalPages: 1,
            hasNext: false,
            hasPrev: false
          }
        );

        if (onCarCountChange && page === 1) {
          onCarCountChange(
            data.pagination?.total || data.cars?.length || 0
          );
        }
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error fetching cars:", error);
      setError("Failed to load cars from database");

      if (page === 1) {
        setAllCars([]);
        setFilteredCars([]);
        if (onCarCountChange) {
          onCarCountChange(0);
        }
      }
    }
  };

  useEffect(() => {
    setLoading(true);
    localStorage.removeItem("cars");
    fetchAllCars(1, true).finally(() => setLoading(false));
    fetchLiveCars();
  }, []);

  const loadMoreCars = async () => {
    if (pagination.hasNext && !loadingMore) {
      setLoadingMore(true);
      await fetchAllCars(pagination.page + 1, true);
      setLoadingMore(false);
    }
  };

  const loadCarPhotos = async () => {
    try {
      const response = await fetch(
        getApiUrl(`cars?page=1&limit=${allCars.length}&includePhotos=true`)
      );

      if (response.ok) {
        const data = await response.json();
        setAllCars(data.cars || []);
        setFilteredCars(data.cars || []);
      }
    } catch (error) {
      console.error("Error loading photos:", error);
    }
  };

useEffect(() => {
  const fetchFilteredCars = async () => {
    try {
      // If search query present → hit backend search
      if (filters && filters.searchQuery && filters.searchQuery.trim() !== "") {
        const response = await fetch(
          getApiUrl(`cars/search?query=${encodeURIComponent(filters.searchQuery)}`)
        );
        if (response.ok) {
          const data = await response.json();
          setFilteredCars(data || []);
          if (onCarCountChange) onCarCountChange(data.length);
        } else {
          console.error("Search API failed:", response.statusText);
          setFilteredCars([]);
          if (onCarCountChange) onCarCountChange(0);
        }
        return;
      }

      // Otherwise → apply normal local filters
      let filtered = [...allCars];

      if (filters) {
          // Apply search by registration number first
          if (filters.searchQuery && filters.searchQuery.trim() !== "") {
            const query = filters.searchQuery.toLowerCase().trim();
            filtered = filtered.filter((car) => {
              const regNum = (car.registrationNumber || car.RegistrationNumber || "").toLowerCase().trim();
              return regNum.includes(query);
            });
          } else {
            if (filters.makeModel && filters.makeModel.length > 0) {
              // makeModel may be 'Brand Model' — match brand or model
              filtered = filtered.filter((car) =>
                filters.makeModel.some((bm) => {
                  const parts = String(bm || "").split(" ");
                  const brandPart = (parts[0] || "").toLowerCase();
                  const modelPart = parts.slice(1).join(" ").toLowerCase();
                  const carBrand = (car.Brand || car.brand || "").toLowerCase();
                  const carModel = (car.Model || car.model || "").toLowerCase();
                  return (
                    (brandPart && carBrand.includes(brandPart)) ||
                    (modelPart && carModel.includes(modelPart)) ||
                    (`${carBrand} ${carModel}`.includes(String(bm || "").toLowerCase()))
                  );
                })
              );
            }

            if (filters.bodyType && filters.bodyType.length > 0) {
              filtered = filtered.filter((car) =>
                filters.bodyType.includes(car.bodyType)
              );
            }

            if (filters.rtoCities && filters.rtoCities.length > 0) {
              // rtoCities is normalized to an array of strings
              filtered = filtered.filter((car) =>
                filters.rtoCities.some((city) =>
                  (car.location || car.registrationPlace || "")
                    .toLowerCase()
                    .includes(String(city || "").toLowerCase())
                )
              );
            }

            if (filters.fuelType && filters.fuelType.length > 0) {
              filtered = filtered.filter((car) =>
                filters.fuelType.includes(car.FuelType)
              );
            }

            if (filters.owner && filters.owner.length > 0) {
              filtered = filtered.filter((car) =>
                filters.owner.includes(car.owner)
              );
            }

            if (filters.transmission && filters.transmission.length > 0) {
              filtered = filtered.filter((car) =>
                filters.transmission.includes(car.transmission)
              );
            }

            if (filters.makeYear && (filters.makeYear.min || filters.makeYear.max)) {
              filtered = filtered.filter((car) => {
                const carYear = parseInt(car.year) || 0;
                const minYear = parseInt(filters.makeYear.min) || 0;
                const maxYear = parseInt(filters.makeYear.max) || 9999;
                return carYear >= minYear && carYear <= maxYear;
              });
            }

            if (filters.kmDriven && (filters.kmDriven.min || filters.kmDriven.max)) {
              filtered = filtered.filter((car) => {
                const carKm = parseInt(car.KMDriven) || 0;
                const minKm = parseInt(filters.kmDriven.min) || 0;
                const maxKm = parseInt(filters.kmDriven.max) || 999999;
                return carKm >= minKm && carKm <= maxKm;
              });
            }

            if (filters.price && (filters.price.min || filters.price.max)) {
              filtered = filtered.filter((car) => {
                const carPrice = parseInt(car.price) || 0;
                const minPrice = parseInt(filters.price.min) || 0;
                const maxPrice = parseInt(filters.price.max) || 99999999;
                return carPrice >= minPrice && carPrice <= maxPrice;
              });
            }
          }
      }

      setFilteredCars(filtered);
      if (onCarCountChange) onCarCountChange(filtered.length);
    } catch (error) {
      console.error("Error applying filters:", error);
      setFilteredCars([]);
      if (onCarCountChange) onCarCountChange(0);
    }
  };

  fetchFilteredCars();
}, [filters, allCars, onCarCountChange]);

   
  return (
    <div className="car-list-container">
      {/* Live Cars Section */}
      <div className="live-car-section" style={{ marginBottom: "2rem" }}>
        <h2 style={{ marginBottom: "1rem" }}>
          Live Cars (with Updated Price)
        </h2>
        {loadingLive ? (
          <div className="car-list-loading">Loading live cars...</div>
        ) : (
          <div className="car-list-grid">
            {liveCars.length === 0 && (
              <div className="car-list-empty">No live cars available</div>
            )}
            {liveCars.map((car) => (
              <div key={car.id} className="car-item-wrapper">
                <CarCard car={car} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buy Cars Section */}
      <h2>Buy Cars</h2>
      <div className="car-list-controls">
        <div className="pagination-info">
          Showing {filteredCars.length} of {pagination.total} cars
        </div>
      </div>

      <div className="car-list-grid">
        {filteredCars.length === 0 && allCars.length > 0 && (
          <div
            className="car-list-empty"
            style={{
              color: "red",
              fontWeight: "bold",
              fontSize: "18px",
              marginTop: "24px"
            }}
          >
            No cars found. Try a different search or check your data.
          </div>
        )}

        {filteredCars.map((car) => (
          <div key={car.id} className="car-item-wrapper">
            <CarCard car={car} />
          </div>
        ))}

        {allCars.length === 0 && (
          <div className="car-list-empty">No cars available</div>
        )}
      </div>

      {pagination.hasNext && (
        <div className="load-more-container">
          <button
            onClick={loadMoreCars}
            className="load-more-btn"
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load More Cars"}
          </button>
        </div>
      )}
    </div>
  );
};

export default AllCarsList;
