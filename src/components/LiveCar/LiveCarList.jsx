


import React, { useState, useEffect } from "react";
import CarCard from "../CarCard";
import { getApiUrl } from "../../utils/api";


const LiveCarList = ({ filters = {} }) => {
  const [liveCars, setLiveCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(getApiUrl("cars/live"))
      .then(res => res.json())
      .then(data => {
        setLiveCars(data);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let filtered = [...liveCars];

    // Search by registration number, brand, model, or fuelType
    if (filters.searchQuery && filters.searchQuery.trim() !== "") {
      const query = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(car => {
        const regNum = (car.registrationNumber || car.RegistrationNumber || "").toLowerCase().trim();
        const brand = (car.brand || car.Brand || "").toLowerCase().trim();
        const model = (car.model || car.Model || "").toLowerCase().trim();
        const fuelType = (car.fuelType || car.FuelType || "").toLowerCase().trim();
        return regNum.includes(query) || brand.includes(query) || model.includes(query) || fuelType.includes(query);
      });
    }

    // Other filters (bodyType, fuelType, transmission, etc.)
    if (filters.bodyType && filters.bodyType.length > 0) {
      filtered = filtered.filter(car =>
        filters.bodyType.includes(car.bodyType || car.BodyType)
      );
    }
    if (filters.fuelType && filters.fuelType.length > 0) {
      filtered = filtered.filter(car =>
        filters.fuelType.includes(car.fuelType || car.FuelType)
      );
    }
    if (filters.transmission && filters.transmission.length > 0) {
      filtered = filtered.filter(car =>
        filters.transmission.includes(car.transmission || car.Transmission)
      );
    }
    if (filters.makeYear && (filters.makeYear.min || filters.makeYear.max)) {
      filtered = filtered.filter(car => {
        const carYear = parseInt(car.year || car.Year) || 0;
        const minYear = parseInt(filters.makeYear.min) || 0;
        const maxYear = parseInt(filters.makeYear.max) || 9999;
        return carYear >= minYear && carYear <= maxYear;
      });
    }
    if (filters.price && (filters.price.min || filters.price.max)) {
      filtered = filtered.filter(car => {
        const carPrice = parseInt(car.price || car.Price) || 0;
        const minPrice = parseInt(filters.price.min) || 0;
        const maxPrice = parseInt(filters.price.max) || 99999999;
        return carPrice >= minPrice && carPrice <= maxPrice;
      });
    }

    setFilteredCars(filtered);
  }, [filters, liveCars]);

  if (loading) return <div>Loading live cars...</div>;

  return (
    <div>
      <div className="car-list-grid">
        {filteredCars.length === 0 && <div>No live cars available.</div>}
        {filteredCars.map(car => (
          <div key={car.id} className="car-item-wrapper" onClick={() => window.location.href = `/CarDetails/${car.id}?fromLiveSection=true`}>
            <CarCard car={car} onSell={(soldId) => setLiveCars(liveCars.filter(c => c.id !== soldId))} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveCarList;

