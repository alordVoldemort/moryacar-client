import React, { useState, useEffect } from "react";
import CarCard from "../CarCard";
import "./SoldCars.css";
import { getApiUrl } from "../../utils/api";
import { FaSearch, FaTimes } from "react-icons/fa";

const SoldCars = () => {
  const [soldCars, setSoldCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSoldCars = async () => {
      try {
        const response = await fetch(getApiUrl('cars/sold'));
        if (response.ok) {
          const carsData = await response.json();
          setSoldCars(carsData);
          setFilteredCars(carsData);
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        setError('Failed to load sold cars from database');
      } finally {
        setLoading(false);
      }
    };

    fetchSoldCars();
  }, []);

  // Filter cars based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCars(soldCars);
    } else {
      const filtered = soldCars.filter(car => 
        (car.registrationNumber || car.RegistrationNumber || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase().trim())
      );
      setFilteredCars(filtered);
    }
  }, [searchQuery, soldCars]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  if (loading) {
    return (
      <div className="sold-cars-container">
        <h2>Sold Cars</h2>
        <div className="sold-cars-loading">Loading sold cars...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sold-cars-container">
        <h2>Sold Cars</h2>
        <div className="sold-cars-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="sold-cars-container">
      <div className="sold-cars-header">
        <h2>Sold Cars</h2>
        <div className="search-container">
          <div className="search-input-wrapper">
            {/* <FaSearch className="search-icon" /> */}
            <input
              type="text"
              placeholder="Search by registration number..."
              value={searchQuery}
              onChange={handleSearch}
              className="search-input"
            />
            {searchQuery && (
              <button onClick={clearSearch} className="clear-search-btn">
                <FaTimes />
              </button>
            )}
          </div>
        </div>
        <div className="sold-cars-count">
          {searchQuery ? (
            <>
              {filteredCars.length.toLocaleString("en-IN")} of {soldCars.length.toLocaleString("en-IN")} cars found
            </>
          ) : (
            <>
              {soldCars.length.toLocaleString("en-IN")} car{soldCars.length !== 1 ? 's' : ''} sold
            </>
          )}
        </div>
      </div>
      
      {filteredCars.length > 0 ? (
        <div className="sold-cars-grid">
          {filteredCars.map((car) => (
            <div key={car.id} className="sold-car-item">
              <div className="sold-overlay">
                <div className="sold-details">
                  <div className="sold-price">
                    ₹{car.sale_price ? Number(car.sale_price).toLocaleString("en-IN") : 'N/A'}
                  </div>
                </div>
                            <span className="sold-badge">SOLD</span>
              </div>
              <CarCard car={car} />
            </div>
          ))}
        </div>
      ) : searchQuery ? (
        <div className="sold-cars-empty">
          <div className="empty-icon">
            <FaSearch size={64} style={{opacity: 0.5}} />
          </div>
          <h3>No Cars Found</h3>
          <p>No sold cars match your search for "{searchQuery}"</p>
          <button onClick={clearSearch} className="clear-search-button">
            Clear Search
          </button>
        </div>
      ) : (
        <div className="sold-cars-empty">
          <div className="empty-icon">📦</div>
          <h3>No Cars Sold Yet</h3>
          <p>When you sell cars, they will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default SoldCars;
