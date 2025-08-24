import React, { useState, useEffect } from "react";
import CarCard from "./CarCard";
import "./CarList.css";
import { getApiUrl } from "../utils/api";

const CarList = ({ filters, onCarCountChange, onCarsDataChange }) => {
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

  const fetchCars = async (page = 1, includePhotos = false) => {
    try {
      const response = await fetch(
        getApiUrl(`cars/available?page=${page}&limit=50&includePhotos=${includePhotos}`)
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched cars from API:', data.cars); // DEBUG LOG
        if (page === 1) {
          setAllCars(data.cars || []);
          setFilteredCars(data.cars || []);
          if (onCarsDataChange) {
            onCarsDataChange(data.cars || []);
          }
        } else {
          setAllCars(prev => [...prev, ...(data.cars || [])]);
          setFilteredCars(prev => [...prev, ...(data.cars || [])]);
        }
        
        setPagination(data.pagination || {
          page: 1,
          limit: 50,
          total: data.cars?.length || 0,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        });
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
      setError('Failed to load cars from database');
      
      // No fallback to localStorage - show empty list if database fails
      if (page === 1) {
        setAllCars([]);
        setFilteredCars([]);
        if (onCarsDataChange) {
          onCarsDataChange([]);
        }
      }
    }
  };

  useEffect(() => {
    setLoading(true);
    // Clear any old localStorage data that might interfere
    localStorage.removeItem("cars");
    fetchCars(1, true).finally(() => setLoading(false)); // Include photos by default
  }, []);

  const loadMoreCars = async () => {
    if (pagination.hasNext && !loadingMore) {
      setLoadingMore(true);
      await fetchCars(pagination.page + 1, true); // Include photos for pagination
      setLoadingMore(false);
    }
  };

  // Apply filters whenever filters or allCars change
  useEffect(() => {
    let filtered = [...allCars];

    // Apply search filter by registration number, brand, model, or fuelType
    if (filters && filters.searchQuery && filters.searchQuery.trim() !== "") {
      const query = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter((car) => {
        const regNum = (car.registrationNumber || car.RegistrationNumber || "").toLowerCase().trim();
        const brand = (car.brand || car.Brand || "").toLowerCase().trim();
        const model = (car.model || car.Model || "").toLowerCase().trim();
        const fuelType = (car.fuelType || car.FuelType || "").toLowerCase().trim();
        return regNum.includes(query) || brand.includes(query) || model.includes(query) || fuelType.includes(query);
      });
    }

    // Apply other filters
    if (filters) {
      if (filters.makeModel && filters.makeModel.length > 0) {
        // makeModel entries may be 'Brand Model' — match by brand or model
        filtered = filtered.filter((car) =>
          filters.makeModel.some((bm) => {
            const parts = String(bm || "").split(" ");
            const brandPart = parts[0] || "";
            const modelPart = parts.slice(1).join(" ") || "";
            const carBrand = (car.brand || car.Brand || "").toLowerCase();
            const carModel = (car.model || car.Model || "").toLowerCase();
            return (
              (brandPart && carBrand.includes(brandPart.toLowerCase())) ||
              (modelPart && carModel.includes(modelPart.toLowerCase())) ||
              // fallback: full string match
              (`${carBrand} ${carModel}`.trim().includes(String(bm || "").toLowerCase()))
            );
          })
        );
      }

      if (filters.bodyType && filters.bodyType.length > 0) {
        filtered = filtered.filter((car) =>
          filters.bodyType.includes(car.bodyType || car.BodyType)
        );
      }

      if (filters.fuelType && filters.fuelType.length > 0) {
        filtered = filtered.filter((car) =>
          filters.fuelType.includes(car.fuelType || car.FuelType)
        );
      }

      if (filters.transmission && filters.transmission.length > 0) {
        filtered = filtered.filter((car) =>
          filters.transmission.includes(car.transmission || car.Transmission)
        );
      }

      if (filters.makeYear && (filters.makeYear.min || filters.makeYear.max)) {
        filtered = filtered.filter((car) => {
          const carYear = parseInt(car.year || car.Year) || 0;
          const minYear = parseInt(filters.makeYear.min) || 0;
          const maxYear = parseInt(filters.makeYear.max) || 9999;
          return carYear >= minYear && carYear <= maxYear;
        });
      }

      if (filters.price && (filters.price.min || filters.price.max)) {
        filtered = filtered.filter((car) => {
          const carPrice = parseInt(car.price || car.Price) || 0;
          const minPrice = parseInt(filters.price.min) || 0;
          const maxPrice = parseInt(filters.price.max) || 99999999;
          return carPrice >= minPrice && carPrice <= maxPrice;
        });
      }
    }

    setFilteredCars(filtered);
    if (onCarCountChange) {
      onCarCountChange(filtered.length);
    }
  }, [filters, allCars, onCarCountChange]);

  const loadCarPhotos = async () => {
    try {
      const response = await fetch(
        getApiUrl(`cars/available?page=1&limit=${allCars.length}&includePhotos=true`)
      );
      
      if (response.ok) {
        const data = await response.json();
        setAllCars(data.cars || []);
        setFilteredCars(data.cars || []);
      }
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  };

  if (loading) {
    return <div className="car-list-loading">Loading cars...</div>;
  }

  if (error && allCars.length === 0) {
    return <div className="car-list-error">{error}</div>;
  }

  return (
    <div className="car-list-container">
      <div className="car-list-grid">
        {filteredCars.length > 0 ? (
          filteredCars.map((car, idx) => (
            car ? <CarCard key={car.id || idx} car={car} /> : <div key={idx} style={{color:'red'}}>Invalid car: {JSON.stringify(car)}</div>
          ))
        ) : (
          <div className="car-list-empty" style={{color:'red',fontWeight:'bold',fontSize:'18px',marginTop:'24px'}}>
            No cars found. Please check your filter selections and try again.
          </div>
        )}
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
            {loadingMore ? 'Loading...' : 'Load More Cars'}
          </button>
        </div>
      )}
    </div>
  );  
};

export default CarList;
