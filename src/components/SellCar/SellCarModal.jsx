import React, { useState } from 'react';
import './SellCarModal.css';
import { getApiUrl } from '../../utils/api';

const SellCarModal = ({ car, isOpen, onClose, onSell }) => {
  const [formData, setFormData] = useState({
    tokenAmount: '',
    salePrice: '',
    firstAmount: '',
    transferredAmount: '',
    loanAmount: '',
    totalAmount: '',
    remainingAmount: '',
    newOwnerPhone: '',
    newOwnerPhone2: '',
    newOwnerEmail: '',
    newOwnerAddress: '',
  });

  // Calculate totalAmount and remainingAmount automatically
  React.useEffect(() => {
    const token = Number(formData.tokenAmount) || 0;
    const first = Number(formData.firstAmount) || 0;
    const transferred = Number(formData.transferredAmount) || 0;
    const loan = Number(formData.loanAmount) || 0;
    const sale = Number(formData.salePrice) || 0;
    const total = token + first + transferred + loan;
    const remaining = sale - total;
    setFormData(prev => ({
      ...prev,
      totalAmount: total,
      remainingAmount: remaining
    }));
  }, [formData.tokenAmount, formData.firstAmount, formData.transferredAmount, formData.loanAmount, formData.salePrice]);

  const [documents, setDocuments] = useState({
    deliveryPhoto: null,
    aadhaarCard: null,
    panCard: null,
    rcBook: null,
    loanNoc: null
  });

  const [loading, setLoading] = useState(false);

  // ...existing code...

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (documentType, file) => {
    if (file) {
      setDocuments(prev => ({
        ...prev,
        [documentType]: file
      }));
    }
  };

  const handleRemoveDocument = (documentType) => {
    setDocuments(prev => ({ ...prev, [documentType]: null }));
    const fileInput = document.querySelector(`input[data-document-type="${documentType}"]`);
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Require Aadhaar Card and PAN Card
    if (!documents.aadhaarCard || !documents.panCard) {
      alert('Please upload both Aadhaar Card and PAN Card before submitting.');
      return;
    }
  // ...existing code...
    setLoading(true);
    try {
      // Prepare FormData for backend integration
      const form = new FormData();
      form.append('salePrice', formData.salePrice);
      form.append('tokenAmount', formData.tokenAmount);
      form.append('tokenPaymentType', formData.tokenPaymentType);
      form.append('firstAmount', formData.firstAmount);
      form.append('firstPaymentType', formData.firstPaymentType);
      form.append('transferredAmount', formData.transferredAmount);
      form.append('transferredPaymentType', formData.transferredPaymentType);
      form.append('loanAmount', formData.loanAmount);
      form.append('totalAmount', formData.totalAmount);
  form.append('newOwnerName', formData.newOwnerName);
  form.append('newOwnerPhone', formData.newOwnerPhone);
  form.append('newOwnerPhone2', formData.newOwnerPhone2);
  form.append('newOwnerEmail', formData.newOwnerEmail);
  form.append('newOwnerAddress', formData.newOwnerAddress);
  form.append('remainingAmount', formData.remainingAmount);
      form.append('soldAt', new Date().toISOString());
      // Append documents as files
      Object.entries(documents).forEach(([key, file]) => {
        if (file) form.append(key, file);
      });
      console.log('SellCarModal: Prepared FormData for sell');
      const res = await fetch(getApiUrl(`cars/${car.id}/sell`), {
        method: 'PUT',
        body: form
      });
      console.log('SellCarModal: Fetch response status:', res.status);
      if (!res.ok) throw new Error('Failed to sell car on server');
      alert('Car sold!');
      if (onSell) onSell(car.id);
      onClose();
      setFormData({
        tokenAmount: '', tokenPaymentType: '', salePrice: '', firstAmount: '',
        firstPaymentType: '', transferredAmount: '', transferredPaymentType: '',
        loanAmount: '', totalAmount: '', newOwnerPhone: '',
        newOwnerEmail: '', newOwnerAddress: '',
      });
      setDocuments({
        deliveryPhoto: null, aadhaarCard: null, panCard: null,
        rcBook: null, loanNoc: null
      });
    } catch (error) {
      console.error('SellCarModal: Error selling car:', error);
      alert('Failed to sell car. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sell-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sell-modal">
        <div className="sell-modal-header">
          <h2>Sell Car</h2>
          <button className="sell-modal-close" onClick={onClose} type="button">
            <span>&times;</span>
          </button>
        </div>

        <div className="sell-modal-content">
          <div className="car-info-banner">
            <h3>{car?.year} {car?.Brand} {car?.Model}</h3>
            <p>Registration: {car?.regCode || 'N/A'}</p>
          </div>

          <form onSubmit={handleSubmit} className="sell-modal-form">
            {/* Payment Information */}
            <div className="sell-section">
              <h3>Payment Information</h3>
              <div className="sell-form-group">
                <label htmlFor="salePrice">Sale Price</label>
                <input
                  type="number"
                  id="salePrice"
                  name="salePrice"
                  value={formData.salePrice}
                  onChange={handleInputChange}
                  placeholder="Enter sale price in ₹"
                  min="0"
                  step="1"
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="tokenAmount">Token Amount</label>
                <input
                  type="number"
                  id="tokenAmount"
                  name="tokenAmount"
                  value={formData.tokenAmount}
                  onChange={handleInputChange}
                  placeholder="Enter token amount in ₹"
                  min="0"
                  step="1"
                />
              </div>
            </div>

            {/* Amount Details */}
            <div className="sell-section">
              <h3>Amount Details</h3>
              <div className="sell-form-group">
                <label htmlFor="firstAmount">First Amount</label>
                <input
                  type="number"
                  id="firstAmount"
                  name="firstAmount"
                  value={formData.firstAmount}
                  onChange={handleInputChange}
                  placeholder="Enter first amount in ₹"
                  min="0"
                  step="1"
                />
              </div>

              <div className="sell-form-group">
                <label htmlFor="transferredAmount">Transferred Amount</label>
                <input
                  type="number"
                  id="transferredAmount"
                  name="transferredAmount"
                  value={formData.transferredAmount}
                  onChange={handleInputChange}
                  placeholder="Enter transferred amount in ₹"
                  min="0"
                  step="1"
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="loanAmount">Loan Amount</label>
                <input
                  type="number"
                  id="loanAmount"
                  name="loanAmount"
                  value={formData.loanAmount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  min="0"
                  step="1"
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="totalAmount">Total Amount</label>
                <input
                  type="number"
                  id="totalAmount"
                  name="totalAmount"
                  value={formData.totalAmount}
                  readOnly
                  placeholder="Calculated total amount in ₹"
                  min="0"
                  step="1"
                  style={{ background: '#f5f5f5' }}
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="remainingAmount">Remaining Amount</label>
                <input
                  type="number"
                  id="remainingAmount"
                  name="remainingAmount"
                  value={formData.remainingAmount}
                  readOnly
                  placeholder="Calculated remaining amount in ₹"
                  min="0"
                  step="1"
                  style={{ background: '#f5f5f5' }}
                />
              </div>
            </div>

            {/* New Owner Information */}
            <div className="sell-section">
              <h3>New Owner Information</h3>
              {/* Removed new owner name field */}
              <div className="sell-form-group">
                <label htmlFor="newOwnerPhone">Phone Number 1</label>
                <input
                  type="tel"
                  id="newOwnerPhone"
                  name="newOwnerPhone"
                  value={formData.newOwnerPhone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  pattern="[0-9]{10}"
                  required
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="newOwnerPhone2">Phone Number 2</label>
                <input
                  type="tel"
                  id="newOwnerPhone2"
                  name="newOwnerPhone2"
                  value={formData.newOwnerPhone2}
                  onChange={handleInputChange}
                  placeholder="Enter second phone number (optional)"
                  pattern="[0-9]{10}"
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="newOwnerEmail">Email Address</label>
                <input
                  type="email"
                  id="newOwnerEmail"
                  name="newOwnerEmail"
                  value={formData.newOwnerEmail}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                />
              </div>
              <div className="sell-form-group">
                <label htmlFor="newOwnerAddress">Address</label>
                <textarea
                  id="newOwnerAddress"
                  name="newOwnerAddress"
                  value={formData.newOwnerAddress}
                  onChange={handleInputChange}
                  placeholder="Enter complete address"
                  rows="3"
                />
              </div>
            </div>

            {/* Delivery Notes Section */}
            <div className="sell-section">
              <h3>Documents</h3>
              <div className="documents-grid">
                {[
                  { key: 'deliveryPhoto', label: 'Delivery Note Photo' },
                  { key: 'aadhaarCard', label: 'Aadhaar Card *' },
                  { key: 'panCard', label: 'PAN Card *' },
                  { key: 'rcBook', label: 'RC Book Photo' },
                  { key: 'loanNoc', label: 'Loan NOC from Bank' }
                ].map(({ key, label }) => (
                  <div key={key} className="document-upload-item">
                    <label className="document-label">{label}</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      data-document-type={key}
                      onChange={(e) => handleFileChange(key, e.target.files[0])}
                      className="document-input"
                    />
                    {documents[key] && (
                      <div className="document-preview">
                        <div className="document-info">
                          <span className="document-name">{documents[key].name}</span>
                          <span className="document-size">
                            {(documents[key].size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDocument(key)}
                          className="document-remove"
                          aria-label={`Remove ${label}`}
                        >
                          &times;
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="sell-modal-actions">
              <button type="button" onClick={onClose} className="btn-cancel">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-sell">
                {loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Processing...
                  </>
                ) : (
                  'Sell Car'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellCarModal;