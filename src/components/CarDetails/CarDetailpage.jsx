import React, { useState, useEffect } from "react";
import "./CarDetailpage.css";
import { FaCarSide, FaArrowLeft, FaUser, FaMoneyBillWave } from "react-icons/fa";
import { LuBadgeInfo } from "react-icons/lu";
import { HiDocument } from "react-icons/hi2";
import { useParams, useNavigate } from "react-router-dom";
import SellCarModal from "../SellCar/SellCarModal";
import ExpenditureManager from "../ExpenditureManager/ExpenditureManager";
import { getApiUrl, getUploadUrl } from "../../utils/api";
import './PaymentDetails.css'
import EditPaymentModal from './EditPaymentModal';

const CarDetailPage = () => {
  // Detect if opened from live section via query param
  const searchParams = new URLSearchParams(window.location.search);
  const fromLiveSection = searchParams.get('fromLiveSection') === 'true';
  const { carId } = useParams();
  const navigate = useNavigate();
  const [carData, setCarData] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDocumentsExpanded, setIsDocumentsExpanded] = useState(false);
  const [isOtherInfoExpanded, setIsOtherInfoExpanded] = useState(false);
  const [isRegistrationFitnessExpanded, setIsRegistrationFitnessExpanded] = useState(false);
  const [isExteriorExpanded, setIsExteriorExpanded] = useState(false);
  const [isNewOwnerExpanded, setIsNewOwnerExpanded] = useState(false);
  const [isExpenditureExpanded, setIsExpenditureExpanded] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isEditPaymentOpen, setIsEditPaymentOpen] = useState(false);

  useEffect(() => {
    const fetchCarData = async () => {
      try {
        const response = await fetch(getApiUrl(`cars/${carId}`));
        if (response.ok) {
          let foundCar = await response.json();
          // Map backend fields to frontend expected fields
          foundCar = {
            ...foundCar,
            Brand: foundCar.Brand || foundCar.brand || '',
            Model: foundCar.Model || foundCar.model || '',
            year: foundCar.year || foundCar.Year || '',
            FuelType: foundCar.FuelType || foundCar.fuelType || '',
            transmission: foundCar.transmission || foundCar.Transmission || '',
            KMDriven: foundCar.KMDriven || foundCar.kilometersDriven || foundCar.kmDriven || '',
            owner: foundCar.owner || foundCar.numberOfOwners || '',
            colour: foundCar.colour || foundCar.Color || foundCar.color || '',
            regCode: foundCar.regCode || foundCar.registrationNumber || foundCar.registration_code || '',
            location: foundCar.location || foundCar.registrationPlace || '',
            price: foundCar.price || foundCar.Price || '',
            sale_price: foundCar.sale_price || foundCar.salePrice || foundCar.sold_price || '',
            sale_date: foundCar.sale_date || foundCar.saleDate || '',
            is_sold: foundCar.is_sold !== undefined ? foundCar.is_sold : (foundCar.sold !== undefined ? !!foundCar.sold : false),
            insurance: foundCar.insurance || foundCar.insuranceType || '',
            showroomEntryDate: foundCar.showroomEntryDate || foundCar.entryDate || foundCar.created_at || '',
            chassisNumber: foundCar.chassisNumber || foundCar.chassis_number || '',
            engineNumber: foundCar.engineNumber || foundCar.engine_number || '',
            new_owner_name: foundCar.new_owner_name || foundCar.newOwnerName || '',
            new_owner_phone: foundCar.new_owner_phone || foundCar.newOwnerPhone || '',
            new_owner_email: foundCar.new_owner_email || foundCar.newOwnerEmail || '',
            new_owner_address: foundCar.new_owner_address || foundCar.newOwnerAddress || '',
          };
          // Parse JSON fields
          try {
            if (foundCar.photos && typeof foundCar.photos === 'string') {
              foundCar.photos = JSON.parse(foundCar.photos);
            }
            if (foundCar.documents && typeof foundCar.documents === 'string') {
              foundCar.documents = JSON.parse(foundCar.documents);
            }
            if (foundCar.otherInfo && typeof foundCar.otherInfo === 'string') {
              foundCar.otherInfo = JSON.parse(foundCar.otherInfo);
            }
            if (foundCar.registrationFitness && typeof foundCar.registrationFitness === 'string') {
              foundCar.registrationFitness = JSON.parse(foundCar.registrationFitness);
            }
            if (foundCar.exteriorIssues && typeof foundCar.exteriorIssues === 'string') {
              foundCar.exteriorIssues = JSON.parse(foundCar.exteriorIssues);
            }
            if (foundCar.Tyres && typeof foundCar.Tyres === 'string') {
              foundCar.Tyres = JSON.parse(foundCar.Tyres);
            }
            if (foundCar.new_owner_documents && typeof foundCar.new_owner_documents === 'string') {
              foundCar.new_owner_documents = JSON.parse(foundCar.new_owner_documents);
            }
          } catch (parseError) {
            foundCar.photos = foundCar.photos || [];
            foundCar.documents = foundCar.documents || {};
            foundCar.otherInfo = foundCar.otherInfo || {};
            foundCar.registrationFitness = foundCar.registrationFitness || {};
            foundCar.exteriorIssues = foundCar.exteriorIssues || [];
            foundCar.Tyres = foundCar.Tyres || [];
            foundCar.new_owner_documents = foundCar.new_owner_documents || {};
          }
          // Fix image/document URLs if needed
          if (Array.isArray(foundCar.photos)) {
            foundCar.photos = foundCar.photos.map(photo => {
              if (photo && !photo.startsWith('http')) {
                // Check if photo already has photos/ prefix
                const photoPath = photo.startsWith('photos/') ? photo : `photos/${photo}`;
                return getUploadUrl(photoPath);
              }
              return photo;
            });
          } else {
            foundCar.photos = []; 
          }
          if (foundCar.documents && typeof foundCar.documents === 'object') {
            Object.keys(foundCar.documents).forEach(key => {
              const doc = foundCar.documents[key];
              if (doc && doc.url && !doc.url.startsWith('http')) {
                foundCar.documents[key].url = getUploadUrl(`documents/${doc.url}`);
              }
            });
          }
          if (foundCar.new_owner_documents && typeof foundCar.new_owner_documents === 'object') {
            Object.keys(foundCar.new_owner_documents).forEach(key => {
              const doc = foundCar.new_owner_documents[key];
              if (doc && doc.url && !doc.url.startsWith('http')) {
                // Backend already provides complete URLs for new owner documents, don't modify them
                // foundCar.new_owner_documents[key].url = getUploadUrl(`documents/${doc.url}`);
              }
            });
          }
          setCarData(foundCar);
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        // Fallback to localStorage
        const cars = JSON.parse(localStorage.getItem("cars")) || [];
        const foundCar = cars.find((c) => c.id?.toString() === carId);
        if (foundCar) {
          setCarData(foundCar);
        }
      }
    };
    fetchCarData();
  }, [carId]);

  const handleSellCar = async (carId, sellData) => {
    try {
      const response = await fetch(getApiUrl(`cars/${carId}/sell`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sellData),
      });

      if (response.ok) {
        alert('Car sold successfully!');
        // Refresh car data to show sold status
        window.location.reload();
      } else {
        throw new Error('Failed to sell car');
      }
    } catch (error) {
      console.error('Error selling car:', error);
      throw error;
    }
  };

  if (!carData) {
    return (
      <div className="car-details-container">
        <div className="car-details-loading">
          <button className="back-button" onClick={() => navigate("/")}>
            <FaArrowLeft /> Back to Cars
          </button>
          <div className="loading-message">No car data available.</div>
        </div>
      </div>
    );
  }

  const nextImage = () => {
    if (carData.photos && carData.photos.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % carData.photos.length);
    }
  };

  const prevImage = () => {
    if (carData.photos && carData.photos.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + carData.photos.length) % carData.photos.length);
    }
  };

  const selectImage = (index) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="car-details-container">
      {/* Image Gallery */}
      <div className="image-gallery">
        <div className="image-container">
          {carData.photos && carData.photos.length > 0 ? (
            <img 
              src={carData.photos[currentImageIndex]} 
              alt="Car main view" 
              className="main-image" 
            />
          ) : (
            <div className="no-image">
              <span>No Image Available</span>
            </div>
          )}
          
          {/* Image Navigation Arrows */}
          {carData.photos && carData.photos.length > 1 && (
            <>
              <button className="image-nav-btn prev-btn" onClick={prevImage}>
                ‹
              </button>
              <button className="image-nav-btn next-btn" onClick={nextImage}>
                ›
              </button>
            </>
          )}
          
          {/* Image counter - only show if there are photos */}
          {carData.photos && carData.photos.length > 0 && (
            <div className="image-counter">
              {currentImageIndex + 1} / {carData.photos.length}
            </div>
          )}
        </div>

        {/* Thumbnail Strip */}
        {carData.photos && carData.photos.length > 1 && (
          <div className="thumbnails">
            {carData.photos.map((img, idx) => (
              <div 
                key={idx} 
                className={`thumbnail ${idx === currentImageIndex ? 'active' : ''}`}
                onClick={() => selectImage(idx)}
              >
                <img src={img} alt={`Car view ${idx + 1}`} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="content">
        {/* Car Info */}
        <div className="car-header">
          <div className="car-header-top">
            <button className="back-button" onClick={() => navigate("/")}>
              <FaArrowLeft /> Back to Cars
            </button>
            {carData.is_sold ? (
              <div className="sold-status">
                <span className="sold-badge">SOLD</span>
                <span className="sold-date">
                  Sold on: {new Date(carData.sale_date).toLocaleDateString()}
                </span>
              </div>
            ) : (
              <>
                {carData.live_price ? (
                  <button
                    className="live-car-button styled-live-car-btn"
                    style={{ backgroundColor: '#28a745', color: 'white', fontWeight: 'bold' }}
                    onClick={() => setIsSellModalOpen(true)}
                  >
                    Sell
                  </button>
                ) : (
                  <button
                    className="live-car-button styled-live-car-btn"
                    onClick={() => setIsSellModalOpen(true)}
                  >
                    Get Car Live
                  </button>
                )}
              </>
            )}
          </div>
          
          <h1 className="car-title">
            {carData.year} {carData.Brand} {carData.Model}
          </h1>
          {/* <div className="car-location">
            📍 {carData.location || "Location not specified"}
            <span className="car-id">ID: {carData.id}</span>
          </div> */}  
          <div className="car-price-section">
            {/* Show only live price if opened from live section, else show both */}
            {fromLiveSection ? (
              carData.live_price && carData.live_price !== "0" && carData.live_price !== 0 && carData.live_price !== "null" && carData.live_price !== null && (
                <div className="car-price">
                  ₹{Number(carData.live_price).toLocaleString(encodeURI('en-IN'))}
                  <span className="price-label">Live Price</span>
                </div>
              )
            ) : (
              <>
                {carData.price && carData.price !== "0" && carData.price !== 0 && carData.price !== "null" && carData.price !== null && (
                  <div className="car-price">
                    ₹{Number(carData.price).toLocaleString(encodeURI('en-IN'))}
                    <span className="price-label">Original Price</span>
                  </div>
                )}
                {carData.live_price && carData.live_price !== "0" && carData.live_price !== 0 && carData.live_price !== "null" && carData.live_price !== null && (
                  <div className="car-price">
                    ₹{Number(carData.live_price).toLocaleString(encodeURI('en-IN'))}
                    <span className="price-label">Live Price</span>
                  </div>
                )}
              </>
            )}
            {/* Show sold price if car is sold */}
            {carData.is_sold === true && carData.sale_price && carData.sale_price !== "0" && carData.sale_price !== 0 && carData.sale_price !== "null" && carData.sale_price !== null && Number(carData.sale_price) > 0 && (
              <div className="sold-price">
                ₹{Number(carData.sale_price).toLocaleString()}
                <span className="price-label">Sold Price</span>
              </div>
            )}
          </div>
        </div>

        {/* Basic Specs */}
        <div className="specs-section">
          <h3>Specifications</h3>
          <div className="specs-grid">
            <div className="spec-item">
              <span className="spec-label">Fuel Type</span>
              <span className="spec-value">{carData.FuelType || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Transmission</span>
              <span className="spec-value">{carData.transmission || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">KM Driven</span>
              <span className="spec-value">{carData.KMDriven ? `${carData.KMDriven} km` : "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Owner</span>
              <span className="spec-value">{carData.owner || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Number</span>
              <span className="spec-value">{carData.number || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Colour</span>
              <span className="spec-value">{carData.colour || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Registration</span>
              <span className="spec-value">{carData.regCode || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Chassis Number</span>
              <span className="spec-value">{carData.chassisNumber || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Engine Number</span>
              <span className="spec-value">{carData.engineNumber || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Insurance</span>
              <span className="spec-value">{carData.insurance || "N/A"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Entry Date</span>
              <span className="spec-value">{
                carData.showroomEntryDate
                  ? new Date(carData.showroomEntryDate).toLocaleDateString()
                  : "N/A"
              }</span>
            </div>
          </div>
        </div>

        {/* Expenditure Management: Only show if not a live car and not sold */}
        {!carData.live_price && !carData.is_sold && (
          <div className="expandable-section">
            <div className="expandable-header" onClick={() => setIsExpenditureExpanded(!isExpenditureExpanded)}>
              <div className="expandable-title">
                <FaMoneyBillWave className="expandable-icon" />
                <span>Expenditure Management</span>
              </div>
              <div className="expandable-toggle">
                <span>{isExpenditureExpanded ? "▲" : "▼"}</span>
              </div>
            </div>
            {isExpenditureExpanded && (
              <div className="expandable-content">
                <ExpenditureManager carId={carData.id} carData={carData} />
              </div>
            )}
          </div>
        )}

        {/* Documents Section */}
        {carData.documents && Object.keys(carData.documents).length > 0 && (
          <div className="expandable-section">
            <div className="expandable-header" onClick={() => setIsDocumentsExpanded(!isDocumentsExpanded)}>
              <div className="expandable-title">
                <HiDocument className="expandable-icon" />
                <span>Documents</span>
              </div>
              <div className="expandable-toggle">
                <span>{isDocumentsExpanded ? "▲" : "▼"}</span>
              </div>
            </div>
            {isDocumentsExpanded && (
              <div className="expandable-content">
                <div className="documents-grid">
                  {Object.entries(carData.documents)
                    .filter(([key]) => {
                      if (fromLiveSection) {
                        // Only show RC and Insurance when opened from live section
                        const k = key.toLowerCase();
                        return (k.includes('rc') || k.includes('insurance')) && !k.includes('aadhaar');
                      }
                      return true;
                    })
                    .map(([key, value]) => {
                      if (value && value.url) {
                        // Debug log for document URLs
                        console.log(`Document: ${key}, URL:`, value.url, 'Type:', value.type);
                        return (
                          <div key={key} className="document-item">
                            <div className="document-label">
                              {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                            </div>
                            <div className="document-preview">
                              {value.type?.includes("pdf") ? (
                                <embed
                                  src={value.url}
                                  type="application/pdf"
                                  className="pdf-preview"
                                />
                              ) : (
                                <img
                                  src={value.url}
                                  alt={`${key} preview`}
                                  className="image-preview"
                                  onError={e => {
                                    e.target.onerror = null;
                                    e.target.style.display = 'none';
                                    const parent = e.target.parentElement;
                                    if (parent) {
                                      parent.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:150px;background:#f0f0f0;color:#666;border-radius:5px;">Image not available</div>';
                                    }
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Other Information */}
        {carData.otherInfo && Object.keys(carData.otherInfo).length > 0 && (
          <div className="expandable-section">
            <div className="expandable-header" onClick={() => setIsOtherInfoExpanded(!isOtherInfoExpanded)}>
              <div className="expandable-title">
                <LuBadgeInfo className="expandable-icon" />
                <span>Other Information</span>
              </div>
              <div className="expandable-toggle">
                <span>{isOtherInfoExpanded ? "▲" : "▼"}</span>
              </div>
            </div>
            {isOtherInfoExpanded && (
              <div className="expandable-content">
                <div className="info-grid">
                  {Object.entries(carData.otherInfo).map(([key, value]) => (
                    <div key={key} className="info-row">
                      <span className="info-label">
                        {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className={`info-value ${value?.toLowerCase() === "no" ? "red" : ""}`}>
                        {value || "N/A"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Registration and Fitness */}
        {carData.registrationFitness && Object.keys(carData.registrationFitness).length > 0 && (
          <div className="expandable-section">
            <div className="expandable-header" onClick={() => setIsRegistrationFitnessExpanded(!isRegistrationFitnessExpanded)}>
              <div className="expandable-title">
                <FaCarSide className="expandable-icon" />
                <span>Registration and Fitness</span>
              </div>
              <div className="expandable-toggle">
                <span>{isRegistrationFitnessExpanded ? "▲" : "▼"}</span>
              </div>
            </div>
            {isRegistrationFitnessExpanded && (
              <div className="expandable-content">
                <div className="info-grid">
                  {Object.entries(carData.registrationFitness).map(([key, value]) => (
                    <div key={key} className="info-row">
                      <span className="info-label">
                        {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className={`info-value ${key === "fitnessReport" ? "green" : ""}`}>
                        {value || "N/A"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Exterior Issues */}
        {carData.exteriorIssues && carData.exteriorIssues.length > 0 && (
          <div className="expandable-section">
            <div className="expandable-header" onClick={() => setIsExteriorExpanded(!isExteriorExpanded)}>
              <div className="expandable-title">
                <span className="expandable-icon">⚡</span>
                <span>Exterior Issues</span>
              </div>
              <div className="expandable-toggle">
                <span>{isExteriorExpanded ? "▲" : "▼"}</span>
              </div>
            </div>
            {isExteriorExpanded && (
              <div className="expandable-content">
                <div className="issues-list">
                  {carData.exteriorIssues.map((issue, idx) => (
                    <div key={idx} className="issue-item">
                      <div className="issue-info">
                        <div className={`status-dot ${issue.type || "good"}`}></div>
                        <div className="issue-details">
                          <span className="issue-name">{issue.item || `Issue ${idx + 1}`}</span>
                          {issue.issue && <span className="issue-desc">{issue.issue}</span>}
                        </div>
                      </div>
                      {issue.image && (
                        <div className="issue-image">
                          <img src={issue.image} alt="Issue" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tyres */}
        {carData.Tyres && carData.Tyres.length > 0 && (
          <div className="expandable-section">
            <div className="expandable-header">
              <div className="expandable-title">
                <span className="expandable-icon">🚗</span>
                <span>Tyres Information</span>
              </div>
            </div>
            <div className="expandable-content">
              <div className="issues-list">
                {carData.Tyres.map((tyre, idx) => (
                  <div key={idx} className="issue-item">
                    <div className="issue-info">
                      <div className={`status-dot ${tyre.type || "working"}`}></div>
                      <div className="issue-details">
                        <span className="issue-name">{tyre.item || `Tyre ${idx + 1}`}</span>
                        {tyre.issue && <span className="issue-desc">{tyre.issue}</span>}
                      </div>
                    </div>
                    {tyre.image && (
                      <div className="issue-image">
                        <img src={tyre.image} alt="Tyre" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* New Owner Information (Only shown if car is sold) */}
        {carData.is_sold && (
          <>
            <div className="expandable-section">
              <div className="expandable-header" onClick={() => setIsNewOwnerExpanded(!isNewOwnerExpanded)}>
                <div className="expandable-title">
                  <FaUser className="expandable-icon" />
                  <span>New Owner Information</span>
                </div>
                <div className="expandable-toggle">
                  <span>{isNewOwnerExpanded ? "▲" : "▼"}</span>
                </div>
              </div>
              {isNewOwnerExpanded && (
                <div className="expandable-content">
                  <div className="new-owner-info">
                    <div className="info-grid">
                      {/* <div className="info-row">
                        <span className="info-label">Name</span>
                        <span className="info-value">{carData.new_owner_name || "N/A"}</span>
                      </div> */}
                      <div className="info-row">
                        <span className="info-label">Phone</span>
                        <span className="info-value">
                          {carData.new_owner_phone || "N/A"}
                          {carData.newOwnerPhone2 ? `, ${carData.newOwnerPhone2}` : ""}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Email</span>
                        <span className="info-value">{carData.new_owner_email || "N/A"}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Address</span>
                        <span className="info-value">{carData.new_owner_address || "N/A"}</span>
                      </div>
                    </div>
                    {/* New Owner Documents */}
                    {carData.new_owner_documents && Object.keys(carData.new_owner_documents).length > 0 && (
                      <div className="new-owner-documents">
                        <h4>New Owner Documents</h4>
                        <div className="documents-grid">
                          {Object.entries(carData.new_owner_documents).map(([key, value]) => {
                            console.log(`New Owner Document: ${key}, URL:`, value.url, 'Type:', value.type);
                            return (
                              value && value.url && (
                                <div key={key} className="document-item">
                                  <div className="document-label">
                                    {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                                  </div>
                                  <div className="document-preview">
                                    {value.type?.includes("pdf") ? (
                                      <embed
                                        src={value.url}
                                        type="application/pdf"
                                        className="pdf-preview"
                                      />
                                    ) : (
                                      <img
                                        src={value.url}
                                        alt={`${key} preview`}
                                        className="image-preview"
                                        onError={e => {
                                          console.log(`Failed to load new owner document image: ${value.url}`);
                                          e.target.onerror = null;
                                          e.target.style.display = 'none';
                                          const parent = e.target.parentElement;
                                          if (parent) {
                                            parent.innerHTML = '<div style=\"display:flex;align-items:center;justify-content:center;height:150px;background:#f0f0f0;color:#666;border-radius:5px;\">Image not available</div>';
                                          }
                                        }}
                                      />
                                    )}
                                  </div>
                                  <div className="document-name">{value.name || "Document"}</div>
                                </div>
                              )
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Payment Details Section */}
            <div className="expandable-section">
              <div className="expandable-header">
                <div className="expandable-title">
                  <FaMoneyBillWave className="expandable-icon" />
                  <span>Payment Details</span>
                </div>
              </div>
              <div className="expandable-content">
                <div className="payment-details-grid" style={{display:'',gridTemplateColumns:'1fr 1fr 1fr',gap:'1rem',marginTop:'1rem'}}>
                  <div className="payment-row"><span className="payment-label">Token Amount</span><span className="payment-value">₹{carData.token_amount || 0}</span><span className="payment-type">{carData.token_payment_type || "N/A"}</span></div>
                  <div className="payment-row"><span className="payment-label">First Payment</span><span className="payment-value">₹{carData.first_amount || 0}</span><span className="payment-type">{carData.first_payment_type || "N/A"}</span></div>
                  <div className="payment-row"><span className="payment-label">Transferred Amount</span><span className="payment-value">₹{carData.transferred_amount || 0}</span><span className="payment-type">{carData.transferred_payment_type || "N/A"}</span></div>
                  <div className="payment-row"><span className="payment-label">Loan Amount</span><span className="payment-value">₹{carData.loan_amount || 0}</span></div>
                  <div className="payment-row"><span className="payment-label">Total Amount</span><span className="payment-value">₹{carData.total_amount || 0}</span></div>
                  <div className="payment-row"><span className="payment-label">Remaining Amount</span><span className="payment-value">₹{carData.remainingAmount || 0}</span></div>
                  <div className="payment-row"><span className="payment-label">Sold Price</span><span className="payment-value">₹{carData.sale_price || 0}</span></div>
                </div>
                <div style={{marginTop:12, display:'flex', gap:8}}>
                  <button className="login-btn" onClick={() => setIsEditPaymentOpen(true)}>Edit Payment</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>


      {/* Live Car Modal */}
      {isSellModalOpen && (
        carData.live_price ? (
          <SellCarModal
            car={carData}
            isOpen={isSellModalOpen}
            onClose={() => setIsSellModalOpen(false)}
            onSell={() => { setIsSellModalOpen(false); window.location.reload(); }}
          />
        ) : (
          <div className="modal-overlay styled-modal-overlay">
            <div className="modal-content styled-modal-content">
              <button
                className="modal-close-btn"
                onClick={() => setIsSellModalOpen(false)}
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 16,
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.7rem',
                  color: '#3949ab',
                  cursor: 'pointer',
                  fontWeight: 700,
                  zIndex: 10
                }}
                aria-label="Close"
              >×</button>
              <h2 style={{marginTop:0, color:'#1a237e'}}>Make Car Live</h2>
              <div style={{marginBottom:'1rem'}}>
                <strong>Brand:</strong> {carData.Brand}<br/>
                <strong>Model:</strong> {carData.Model}<br/>
                <strong>Year:</strong> {carData.year}<br/>
                <strong>Fuel Type:</strong> {carData.FuelType}<br/>
                <strong>Transmission:</strong> {carData.transmission}<br/>
                <strong>KM Driven:</strong> {carData.KMDriven}<br/>
                <strong>Owner:</strong> {carData.owner}<br/>
                <strong>Color:</strong> {carData.colour}<br/>
                <strong>Registration:</strong> {carData.regCode}<br/>
                <strong>Insurance:</strong> {carData.insurance}<br/>
                <strong>Entry Date:</strong> {carData.showroomEntryDate}<br/>
              </div>
              <label htmlFor="sellingPrice" style={{fontWeight:'bold', color:'#333'}}>Selling Price</label>
              <input
                id="sellingPrice"
                type="number"
                defaultValue={carData.price}
                placeholder="Enter selling price"
                style={{ width: '100%', marginBottom: '1rem', padding:'0.5rem', borderRadius:'6px', border:'1px solid #bdbdbd', fontSize:'1rem' }}
              />
              <button
                className="styled-live-car-btn"
                style={{ width: '100%', marginTop: '1rem', fontSize: '1.1rem' }}
                onClick={async () => {
                  const price = document.getElementById('sellingPrice').value;
                  await fetch(getApiUrl(`cars/${carData.id}/live`), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ live_price: price })
                  });
                  setIsSellModalOpen(false);
                  alert('Car is now live!');
                  window.location.reload();
                }}
              >
                Make Car Live
              </button>
            </div>
          </div>
        )
      )}

      <EditPaymentModal
        isOpen={isEditPaymentOpen}
        onClose={() => setIsEditPaymentOpen(false)}
        car={carData}
        onSaved={() => window.location.reload()}
      />

    </div>
  );
};


export default CarDetailPage;
