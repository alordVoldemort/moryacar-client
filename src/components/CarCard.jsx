
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SellCarModal from "./SellCar/SellCarModal";
import "./CarCard.css";
import { getUploadUrl } from "../utils/api";
import carPlaceholder from "../assets/Cardemo.jpg";


export default function CarCard({ car }) {
  // Detect mobile view
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 600);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  if (!car) return null;
  const navigate = useNavigate();
  const [fav, setFav] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Build images array from available fields - prioritize car photos
  let images = [];
  
  // Debug: Log what we're receiving for this specific car
  console.log(`CarCard for car ID ${car.id}:`, {
    photos: car.photos,
    photosType: typeof car.photos,
    photosLength: Array.isArray(car.photos) ? car.photos.length : 'not array',
    brand: car.brand,
    model: car.model
  });
  
  // First priority: Car photos
  if (car.photos) {
    if (typeof car.photos === 'string') {
      try {
        const arr = JSON.parse(car.photos);
        if (Array.isArray(arr) && arr.length > 0) {
          images = arr
            .filter(p => p && p.trim() !== '') // Filter out empty/null values
            .map(p => {
              // If already a full URL, use as is
              if (p.startsWith('http')) return p;
              // If it's a filename, construct URL
              return getUploadUrl(`photos/${p}`);
            });
        }
      } catch (e) {
        console.log(`JSON parse error for car ${car.id} photos:`, e);
        // If JSON parse fails, treat as single photo
        if (car.photos.startsWith('http')) {
          images = [car.photos];
        } else if (car.photos.trim() !== '') {
          images = [getUploadUrl(`photos/${car.photos}`)];
        }
      }
    } else if (Array.isArray(car.photos)) {
      images = car.photos
        .filter(p => p && p.trim() !== '') // Filter out empty/null values
        .map(p => {
          // If already a full URL, use as is
          if (p.startsWith('http')) return p;
          // If it's a filename, construct URL
          return getUploadUrl(`photos/${p}`);
        });
    }
  }
  
  console.log(`Car ${car.id} final images:`, images);
  
  // Fallback: Use placeholder if no valid photos found
  if (!images || images.length === 0) {
    console.log(`Car ${car.id} using placeholder - no photos found`);
    // Use a car placeholder image instead of documents
    images = [carPlaceholder];
  }

  const handleClick = () => {
    navigate(`/CarDetails/${car.id}`);
  };

  // Responsive layout
  if (isMobile) {
    return (
      <div className={`car-card car-card--mobile${car.is_sold ? ' car-card--sold' : ''}`} onClick={handleClick} style={{ cursor: "pointer", position: "relative" }}>
        {car.is_sold && (
          <div className="car-card__sold-overlay">
            <span className="car-card__sold-text">SOLD</span>
          </div>
        )}
        <div className="car-card__mobile-row">
          <div className="car-card__image-container car-card__image-container--mobile">
            <img
              src={images[currentImageIndex]}
              alt={`${car.brand} ${car.model}`}
              className="car-card__image car-card__image--mobile"
            />
          </div>
          <div className="car-card__info-block">
            <div className="car-card__title-row">
              <span className="car-card__title-mobile"> {car.brand} {car.model} {car.variant}</span>
            </div>
            <div className="car-card__location-row">
              <span>{car.registrationNumber}</span>
              {car.registrationPlace && <span className="car-card__location-sep"></span>}
            </div>
            <div className="car-card__specs-row">
              <span className="car-card__spec-item-mobile">{car.fuelType}</span>
              <span className="car-card__spec-sep-mobile">|</span>
              <span className="car-card__spec-item-mobile">{car.transmission}</span>
              <span className="car-card__spec-sep-mobile">|</span>
              <span className="car-card__spec-item-mobile">{car.kilometersDriven} km</span>
              {car.numberOfOwners && <span className="car-card__spec-sep-mobile">|</span>}
              {car.numberOfOwners && <span className="car-card__spec-item-mobile">{car.numberOfOwners} Owner</span>}
            </div>
            <div className="car-card__price-row">
              <span className="car-card__price-label-mobile">Price:</span>
              <span className="car-card__price-value-mobile">
                ₹{car.price ? Number(car.price).toLocaleString('en-IN') : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  // Desktop/Tablet layout
  return (
    <div className={`car-card${car.is_sold ? ' car-card--sold' : ''}`} onClick={handleClick} style={{ cursor: "pointer", position: "relative" }}>
      {/* Sold badge overlay */}
      {car.is_sold && (
        <div className="car-card__sold-overlay">
          <span className="car-card__sold-text">SOLD</span>
        </div>
      )}
      <div className="car-card__image-container">
        <img
          src={images[currentImageIndex]}
          alt={`${car.brand} ${car.model}`}
          className="car-card__image"
        />
      </div>
      <div className="car-card__details">
        <div className="car-card__title">{car.year} {car.brand} {car.model} {car.variant}</div>
        <div className="car-card__location">
          <span>{car.registrationNumber}</span>
          {car.registrationPlace && <span className="car-card__location-sep"></span>}
        </div>
        <div className="car-card__specs">
          <div className="car-card__spec-item">{car.fuelType}</div>
          <div className="car-card__spec-item">{car.transmission}</div>
          <div className="car-card__spec-item">{car.kilometersDriven} km</div>
          {car.numberOfOwners && <div className="car-card__spec-item">{car.numberOfOwners} Owner</div>}
        </div>
        <div className="car-card__price-section">
          <span className="car-card__price-label">Price:</span>
          <span className="car-card__price-value">₹{car.price ? Number(car.price).toLocaleString() : 'N/A'}</span>
        </div>
      </div>
    </div>  
  );
}
