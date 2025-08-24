import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddCar.css";
import { getApiUrl } from "../../utils/api";
import "react-toastify/dist/ReactToastify.css";

const AddCar = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    // Basic Car Details
    photos: [], // Array of File objects
    brand: "",
    model: "",
    variant: "",
    year: "",
    manufacturingMonth: "",
    numberOfOwners: "",
    colour: "",
    fuelType: "",
    transmission: "",
    registrationNumber: "",
    registrationPlace: "",
    price: "",
    kilometersDriven: "",
    insuranceType: "",
    engineNumber: "",
    chassisNumber: "",
    documents: {
      aadhaarCard: null,
      panCard: null,
      rcBook: null,
      insurancePapers: null
    },
  form29Front: null,
  form29Back: null,
  form28Front: null,
  form28Back: null,
  form30Front: null,
  clientMobile: ""
  });

  const [errors, setErrors] = useState({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    // Validation based on field type
    let sanitizedValue = value;
    let error = "";

    // Character limits
    const limits = {
      brand: { min: 2, max: 20 },
      model: { min: 1, max: 20 },
      variant: { min: 1, max: 20 },
      colour: { min: 3, max: 15 },
      registrationPlace: { min: 2, max: 20 },
      registrationNumber: { min: 6, max: 15 },
      year: { min: 4, max: 4 },
      price: { min: 1, max: 9 },
      kilometersDriven: { min: 1, max: 7 },
      engineNumber: { min: 5, max: 20 },
      chassisNumber: { min: 10, max: 20 },
      clientMobile: { min: 10, max: 10 }
    };

    switch (name) {
      case "brand":
      case "model":
      case "variant":
      case "colour":
      case "registrationPlace":
        if (value && !/^[a-zA-Z\s]*$/.test(value)) {
          error = "Only alphabetic characters are allowed.";
          sanitizedValue = value.replace(/[^a-zA-Z\s]/g, "");
        }
        if (sanitizedValue.length > limits[name].max) {
          error = `Maximum ${limits[name].max} characters allowed.`;
          sanitizedValue = sanitizedValue.slice(0, limits[name].max);
        }
        if (sanitizedValue.length < limits[name].min && sanitizedValue.length > 0) {
          error = `Minimum ${limits[name].min} characters required.`;
        }
        break;

      case "year":
        if (value && !/^[0-9]*$/.test(value)) {
          error = "Only numbers are allowed.";
          sanitizedValue = value.replace(/[^0-9]/g, "");
        }
        sanitizedValue = sanitizedValue.slice(0, limits.year.max);
        if (sanitizedValue.length < limits.year.min && sanitizedValue.length > 0) {
          error = "Year must be 4 digits.";
        }
        if (sanitizedValue && (parseInt(sanitizedValue) < 1980 || parseInt(sanitizedValue) > new Date().getFullYear())) {
          error = `Year must be between 1980 and ${new Date().getFullYear()}.`;
        }
        break;

      case "kilometersDriven":
        if (value && !/^[0-9]*$/.test(value)) {
          error = "Only numbers are allowed.";
          sanitizedValue = value.replace(/[^0-9]/g, "");
        }
        sanitizedValue = sanitizedValue.slice(0, limits.kilometersDriven.max);
        if (sanitizedValue && (parseInt(sanitizedValue) < 0 || parseInt(sanitizedValue) > 9999999)) {
          error = "Kilometers must be between 0 and 9999999.";
        }
        break;

      case "price":
        if (value && !/^[0-9.]*$/.test(value)) {
          error = "Only numbers and decimal point are allowed.";
          sanitizedValue = value.replace(/[^0-9.]/g, "");
        }
        sanitizedValue = sanitizedValue.slice(0, limits.price.max);
        if (sanitizedValue && (parseInt(sanitizedValue) < 10000 || parseInt(sanitizedValue) > 99999999)) {
          error = "Price must be between ₹10,000 and ₹99,999,999.";
        }
        break;

      case "registrationNumber":
        sanitizedValue = value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, limits.registrationNumber.max);
        if (sanitizedValue.length < limits.registrationNumber.min && sanitizedValue.length > 0) {
          error = `Minimum ${limits.registrationNumber.min} characters required.`;
        }
        break;

      case "engineNumber":
        sanitizedValue = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, limits.engineNumber.max);
        if (sanitizedValue.length < limits.engineNumber.min && sanitizedValue.length > 0) {
          error = `Minimum ${limits.engineNumber.min} characters required.`;
        }
        break;

      case "chassisNumber":
        sanitizedValue = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, limits.chassisNumber.max);
        if (sanitizedValue.length < limits.chassisNumber.min && sanitizedValue.length > 0) {
          error = `Minimum ${limits.chassisNumber.min} characters required.`;
        }
        break;
    }
    // Validate mobile number
    if (name === "clientMobile") {
      sanitizedValue = value.replace(/[^0-9]/g, "").slice(0, limits.clientMobile.max);
      if (sanitizedValue.length < limits.clientMobile.min && sanitizedValue.length > 0) {
        error = "Enter a valid 10-digit mobile number.";
      }
    }

    setErrors(prev => ({ ...prev, [name]: error }));
    setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
  };

  // Handle owner count selection
  const handleOwnerCountChange = (count) => {
    setFormData(prev => ({ ...prev, numberOfOwners: count }));
  };

  // Handle photo upload (store File objects)
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (formData.photos.length + files.length > 10) {
      window.toast && window.toast("Maximum 10 photos allowed.", { type: "warning" });
      return;
    }
    setUploadingPhoto(true);
    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, ...files]
    }));
    setErrors(prev => ({ ...prev, photos: "" }));
    setUploadingPhoto(false);
    e.target.value = "";
  };

  // Remove photo
  const removePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  // Handle document upload (store File object)
  const handleDocumentUpload = (e, docType) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      window.toast && window.toast("File size should not exceed 5MB.", { type: "warning" });
      return;
    }
    // If docType is a top-level field, set it there, else in documents
    const topLevelDocs = ["form29Front", "form29Back", "form28Front", "form28Back", "form30Front"];
    if (topLevelDocs.includes(docType)) {
      setFormData(prev => ({ ...prev, [docType]: file }));
      setErrors(prev => ({ ...prev, [docType]: "" }));
    } else {
      setFormData(prev => ({
        ...prev,
        documents: { ...prev.documents, [docType]: file }
      }));
      setErrors(prev => ({ ...prev, [`documents.${docType}`]: "" }));
    }
  };

  // Form validation (only for Aadhaar and PAN)
  // Strict validation for all required fields
  const validateForm = () => {
    const newErrors = {};
    // Required fields
    const requiredFields = [
      "brand", "model", "variant", "year", "manufacturingMonth", "numberOfOwners", "colour", "fuelType", "transmission", "registrationNumber", "registrationPlace", "price", "kilometersDriven", "insuranceType", "engineNumber", "chassisNumber", "clientMobile"
    ];
    requiredFields.forEach(field => {
      if (!formData[field] || (typeof formData[field] === "string" && formData[field].trim() === "")) {
        newErrors[field] = "This field is required";
      }
    });
    // Aadhaar and PAN
    if (!formData.documents.aadhaarCard) newErrors["documents.aadhaarCard"] = "Aadhaar card is required";
    if (!formData.documents.panCard) newErrors["documents.panCard"] = "PAN card is required";
    // Photos (optional, just warning)
    if (formData.photos.length === 0) {
      newErrors["photos"] = "Consider adding photos to make your car listing more attractive";
    }
    return newErrors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    setErrors(formErrors);
    // Block submission if any required field is missing or invalid
    const requiredErrorKeys = Object.keys(formErrors).filter(key => key !== "photos");
    if (requiredErrorKeys.length > 0) {
      window.toast && window.toast("Please fill all required fields and upload Aadhaar and PAN cards before submitting.", { type: "warning" });
      return;
    }
    // For photos, just show warning but allow submission
    if (formErrors.photos) {
      const confirmSubmit = confirm(
        "No car photos uploaded. Your listing will be less attractive to buyers. Do you want to continue anyway?"
      );
      if (!confirmSubmit) {
        return;
      }
    }

    try {
      const data = new FormData();
      // Append photos
      formData.photos.forEach((file) => {
        data.append("photos", file);
      });
      // Append text fields
      [
        "brand",
        "model",
        "variant",
        "year",
        "manufacturingMonth",
        "numberOfOwners",
        "colour",
        "fuelType",
        "transmission",
        "registrationNumber",
        "registrationPlace",
        "price",
        "kilometersDriven",
        "insuranceType",
        "engineNumber",
        "chassisNumber",
        "clientMobile"
      ].forEach((key) => {
        data.append(key, formData[key]);
      });
      // Always append all required document fields for backend Multer config
      const docFields = [
        "aadhaarCard",
        "panCard",
        "rcBook",
        "insurancePapers",
        "form29Front",
        "form29Back",
        "form28Front",
        "form28Back",
        "form30Front"
      ];
      docFields.forEach((key) => {
        // Try from formData.documents first, then top-level formData
        const file = (formData.documents && formData.documents[key]) || formData[key];
        if (file) data.append(key, file);
      });

      const response = await fetch(getApiUrl("cars/add"), {
        method: "POST",
        body: data
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to add car");
      }
      const result = await response.json();
      console.log('Car added successfully:', result);
      window.toast && window.toast("Car added successfully!", { type: "success" });
      
      // Reset form after successful submission
      setFormData({
        photos: [],
        brand: "",
        model: "",
        variant: "",
        year: "",
        manufacturingMonth: "",
        numberOfOwners: "",
        colour: "",
        fuelType: "",
        transmission: "",
        registrationNumber: "",
        registrationPlace: "",
        price: "",
        kilometersDriven: "",
        insuranceType: "",
        engineNumber: "",
        chassisNumber: "",
        documents: {
          aadhaarCard: null,
          panCard: null,
          rcBook: null,
          insurancePapers: null
        },
        form29Front: null,
        form29Back: null,
        form28Front: null,
        form28Back: null,
        form30Front: null,
        clientMobile: ""
      });
      setErrors({});
      
      // Clear any potential old car data from browser storage
      localStorage.removeItem("cars");
      sessionStorage.removeItem("cars");
      
      // Navigate to cars list to see the new car
      setTimeout(() => {
        navigate("/");
      }, 1500); // Small delay to show success message
    } catch (error) {
      console.error('Error adding car:', error);
      window.toast && window.toast("Error submitting form. Please try again.", { type: "error" });
    }
  };

  const renderError = (fieldName) =>
    errors[fieldName] ? <span className="error-message">{errors[fieldName]}</span> : null;

  return (
    <div className="add-car-container">
      <h2>Add Car Details</h2>
      <form className="addcar-form" onSubmit={handleSubmit}>

        {/* Photo Upload */}
        <div className="form-group">
          <label>
             Upload Car Photos
            <small>(Add photos to showcase your car better)</small>
          </label>
          <div className="photo-upload-section">
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#10316b' }}>Add Car Images</h4>
              <p className="photo-upload-hint">
                <strong>Upload clear photos of your car</strong> to attract more buyers.
                <br />Maximum 10 images, under 5MB each.
              </p>
            </div>
            {formData.photos.length < 10 && (
              <>
                <input
                  id="photoInput"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  style={{ display: "none" }}
                />
                <label
                  htmlFor="photoInput"
                  className={`photo-upload-btn-add ${uploadingPhoto ? "uploading" : ""}`}
                >
                  {uploadingPhoto ? "📤 Uploading..." : " Choose Photos"}
                </label>
              </>
            )}
            <div className="photo-count">
              {formData.photos.length}/10 photos uploaded
              {formData.photos.length >= 10 && <span className="max-reached"> (Maximum reached)</span>}
            </div>
          </div>
          {formData.photos.length > 0 && (
            <div className="photo-preview-grid">
              {formData.photos.map((photo, index) => (
                <div key={index} className="photo-preview-item">
                  <img
                    src={URL.createObjectURL(photo)}
                    alt={`Car ${index + 1}`}
                    className="photo-thumbnail"
                  />
                  <button
                    type="button"
                    className="remove-photo-btn"
                    onClick={() => removePhoto(index)}
                    title="Remove this photo"
                  >
                    &times;
                  </button>
                  <span className="photo-number">{index + 1}</span>
                </div>
              ))}
            </div>
          )}
          {renderError("photos")}
        </div>

        {/* Basic Car Information */}
        <fieldset className="fieldset">
          <legend>Basic Car Information</legend>
          <div className="form-row">
            <div className="form-group">
              <label>Brand/Make</label>
              <input
                type="text"
                name="brand"
                placeholder="e.g., Maruti, Honda, Hyundai"
                value={formData.brand}
                onChange={handleChange}
                className={errors.brand ? "error" : ""}
              />
              {renderError("brand")}
            </div>
            <div className="form-group">
              <label>Model</label>
              <input
                type="text"
                name="model"
                placeholder="e.g., Swift, City, Creta"
                value={formData.model}
                onChange={handleChange}
                className={errors.model ? "error" : ""}
              />
              {renderError("model")}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Mobile Number</label>
              <input
                type="text"
                name="clientMobile"
                placeholder="Enter 10-digit mobile number"
                value={formData.clientMobile}
                onChange={handleChange}
                className={errors.clientMobile ? "error" : ""}
                maxLength={10}
              />
              {renderError("clientMobile")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Variant</label>
              <input
                type="text"
                name="variant"
                placeholder="e.g., VDI, ZDI"
                value={formData.variant}
                onChange={handleChange}
                className={errors.variant ? "error" : ""}
              />
              {renderError("variant")}
            </div>
            <div className="form-group">
              <label>Year</label>
              <input
                type="text"
                name="year"
                placeholder="e.g., 2020, 2024"
                value={formData.year}
                onChange={handleChange}
                className={errors.year ? "error" : ""}
              />
              {renderError("year")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Manufacturing Month</label>
              <select
                name="manufacturingMonth"
                value={formData.manufacturingMonth}
                onChange={handleChange}
                className={errors.manufacturingMonth ? "error" : ""}
              >
                <option value="">Select Month</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
                <option value="April">April</option>
                <option value="May">May</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
              </select>
              {renderError("manufacturingMonth")}
            </div>
            <div className="form-group">
              <label>No. of Owners </label>
              <div className="owner-count-buttons">
                {["1st", "2nd", "3rd", "4th", "4+"].map((owner) => (
                  <button
                    key={owner}
                    type="button"
                    className={`owner-btn ${formData.numberOfOwners === owner ? "active" : ""}`}
                    onClick={() => handleOwnerCountChange(owner)}
                  >
                    {owner}
                  </button>
                ))}
              </div>
              {renderError("numberOfOwners")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Colour</label>
              <input
                type="text"
                name="colour"
                placeholder="Car Colour"
                value={formData.colour}
                onChange={handleChange}
                className={errors.colour ? "error" : ""}
              />
              {renderError("colour")}
            </div>
            <div className="form-group">
              <label>Fuel Type</label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className={errors.fuelType ? "error" : ""}
              >
                <option value="">Select Fuel Type</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="Electric">Electric</option>
              </select>
              {renderError("fuelType")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Transmission</label>
              <select
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
                className={errors.transmission ? "error" : ""}
              >
                <option value="">Select Transmission</option>
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
              {renderError("transmission")}
            </div>
            <div className="form-group">
              <label>Insurance Type</label>
              <div className="radio-group-inline">
                <div className="radio-item-inline">
                  <input
                    type="radio"
                    id="comprehensive-inline"
                    name="insuranceType"
                    value="Comprehensive"
                    checked={formData.insuranceType === "Comprehensive"}
                    onChange={handleChange}
                  />
                  <label htmlFor="comprehensive-inline">Comprehensive</label>
                </div>
                <div className="radio-item-inline">
                  <input
                    type="radio"
                    id="zeroDepreciation-inline"
                    name="insuranceType"
                    value="Zero Depreciation"
                    checked={formData.insuranceType === "Zero Depreciation"}
                    onChange={handleChange}
                  />
                  <label htmlFor="zeroDepreciation-inline">Zero Depreciation</label>
                </div>
                <div className="radio-item-inline">
                  <input
                    type="radio"
                    id="thirdParty-inline"
                    name="insuranceType"
                    value="Third Party"
                    checked={formData.insuranceType === "Third Party"}
                    onChange={handleChange}
                  />
                  <label htmlFor="thirdParty-inline">Third Party</label>
                </div>
                <div className="radio-item-inline">
                  <input
                    type="radio"
                    id="noInsurance-inline"
                    name="insuranceType"
                    value="No"
                    checked={formData.insuranceType === "No"}
                    onChange={handleChange}
                  />
                  <label htmlFor="noInsurance-inline">No</label>
                </div>
              </div>
              {renderError("insuranceType")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Registration Number</label>
              <input
                type="text"
                name="registrationNumber"
                placeholder="e.g., MH12AB1234"
                value={formData.registrationNumber}
                onChange={handleChange}
                className={errors.registrationNumber ? "error" : ""}
              />
              {renderError("registrationNumber")}
            </div>
            <div className="form-group">
              <label>Registration Place</label>
              <input
                type="text"
                name="registrationPlace"
                placeholder="Registration location"
                value={formData.registrationPlace}
                onChange={handleChange}
                className={errors.registrationPlace ? "error" : ""}
              />
              {renderError("registrationPlace")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹)</label>
              <input
                type="text"
                name="price"
                placeholder="Selling price"
                value={formData.price}
                onChange={handleChange}
                className={errors.price ? "error" : ""}
              />
              {renderError("price")}
            </div>
            <div className="form-group">
              <label>Kilometers Driven</label>
              <input
                type="text"
                name="kilometersDriven"
                placeholder="e.g., 15,000 km"
                value={formData.kilometersDriven}
                onChange={handleChange}
                className={errors.kilometersDriven ? "error" : ""}
              />
              {renderError("kilometersDriven")}
            </div>

            <div className="form-group">
              <label>Engine Number</label>
              <input
                type="text"
                name="engineNumber"
                placeholder="Enter engine number"
                value={formData.engineNumber}
                onChange={handleChange}
                className={errors.engineNumber ? "error" : ""}
              />
              {renderError("engineNumber")}
            </div>

            <div className="form-group">
              <label>Chassis Number</label>
              <input
                type="text"
                name="chassisNumber"
                placeholder="Enter chassis number"
                value={formData.chassisNumber}
                onChange={handleChange}
                className={errors.chassisNumber ? "error" : ""}
              />
              {renderError("chassisNumber")}
            </div>
          </div>

        </fieldset>

        {/* Documents Upload */}
        <fieldset className="fieldset">
          <legend>Documents Upload</legend>
          
          {/* Aadhaar and PAN Cards - Required */}
          <div className="form-row">
            <div className="form-group">
              <label>Aadhaar Card *</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "aadhaarCard")}
                className={errors["documents.aadhaarCard"] ? "error" : ""}
              />
              {formData.documents.aadhaarCard && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("documents.aadhaarCard")}
            </div>
            <div className="form-group">
              <label>PAN Card *</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "panCard")}
                className={errors["documents.panCard"] ? "error" : ""}
              />
              {formData.documents.panCard && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("documents.panCard")}
            </div>
          </div>

          {/* Other Documents - Optional */}
          <div className="form-row">
            <div className="form-group">
              <label>RC Book</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "rcBook")}
                className={errors["documents.rcBook"] ? "error" : ""}
              />
              {formData.documents.rcBook && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("documents.rcBook")}
            </div>
            <div className="form-group">
              <label>Insurance Papers</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "insurancePapers")}
                className={errors["documents.insurancePapers"] ? "error" : ""}
              />
              {formData.documents.insurancePapers && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("documents.insurancePapers")}
            </div>
          </div>
          {/* Form 29 Front/Back */}
          <div className="form-row">
            <div className="form-group">
              <label>Form 29 (Front Side)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "form29Front")}
                className={errors["form29Front"] ? "error" : ""}
              />
              {formData.form29Front && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("form29Front")}
            </div>
            <div className="form-group">
              <label>Form 29 (Back Side)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "form29Back")}
                className={errors["form29Back"] ? "error" : ""}
              />
              {formData.form29Back && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("form29Back")}
            </div>
          </div>
          {/* Form 28 Front/Back */}
          <div className="form-row">
            <div className="form-group">
              <label>Form 28 (Front Side)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "form28Front")}
                className={errors["form28Front"] ? "error" : ""}
              />
              {formData.form28Front && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("form28Front")}
            </div>
            <div className="form-group">
              <label>Form 28 (Back Side)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "form28Back")}
                className={errors["form28Back"] ? "error" : ""}
              />
              {formData.form28Back && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("form28Back")}
            </div>
          </div>
          {/* Form 30 Front */}
          <div className="form-row">
            <div className="form-group">
              <label>Form 30 (Front Side)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => handleDocumentUpload(e, "form30Front")}
                className={errors["form30Front"] ? "error" : ""}
              />
              {formData.form30Front && (
                <div className="file-preview">
                  <span>✓ File uploaded</span>
                </div>
              )}
              {renderError("form30Front")}
            </div>
          </div>
        </fieldset>

        <button type="submit" className="submit-btn" disabled={uploadingPhoto}>
          {uploadingPhoto ? "Processing..." : "Add Car"}
        </button>
      </form>
    </div>
  );
};

export default AddCar;