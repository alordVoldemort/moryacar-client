import React, { useState, useEffect } from 'react';
import './PaymentDetails.css';
import { getApiUrl } from '../../utils/api';

const EditPaymentModal = ({ isOpen, onClose, car, onSaved }) => {
  const [form, setForm] = useState({
    tokenAmount: '', tokenPaymentType: '', firstAmount: '', firstPaymentType: '',
    transferredAmount: '', transferredPaymentType: '', loanAmount: '', totalAmount: '', remainingAmount: '', salePrice: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (car) {
      setForm({
        tokenAmount: car.token_amount || car.tokenAmount || '',
        tokenPaymentType: car.token_payment_type || car.tokenPaymentType || '',
        firstAmount: car.first_amount || car.firstAmount || '',
        firstPaymentType: car.first_payment_type || car.firstPaymentType || '',
        transferredAmount: car.transferred_amount || car.transferredAmount || '',
        transferredPaymentType: car.transferred_payment_type || car.transferredPaymentType || '',
        loanAmount: car.loan_amount || car.loanAmount || '',
        totalAmount: car.total_amount || car.totalAmount || '',
        remainingAmount: car.remainingAmount || car.remainingAmount || '',
        salePrice: car.sale_price || car.salePrice || ''
      });
    }
  }, [car]);

  useEffect(() => {
    // recalc total and remaining if relevant fields change
    const token = Number(form.tokenAmount) || 0;
    const first = Number(form.firstAmount) || 0;
    const transferred = Number(form.transferredAmount) || 0;
    const loan = Number(form.loanAmount) || 0;
    const sale = Number(form.salePrice) || 0;
    const total = token + first + transferred + loan;
    const remaining = sale - total;
    if (total !== Number(form.totalAmount)) setForm(f => ({ ...f, totalAmount: total }));
    if (remaining !== Number(form.remainingAmount)) setForm(f => ({ ...f, remainingAmount: remaining }));
  }, [form.tokenAmount, form.firstAmount, form.transferredAmount, form.loanAmount, form.salePrice]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const url = getApiUrl(`cars/${car.id}/payment`);
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      alert(err.message || 'Unable to save payment');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sell-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sell-modal">
        <div className="sell-modal-header">
          <h2>Edit Payment</h2>
          <button className="sell-modal-close" onClick={onClose} type="button"><span>&times;</span></button>
        </div>
        <div className="sell-modal-content">
          <form onSubmit={handleSubmit} className="sell-modal-form">
            <div className="sell-section">
              <div className="sell-form-group">
                <label>Sale Price</label>
                <input name="salePrice" type="number" value={form.salePrice} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Token Amount</label>
                <input name="tokenAmount" type="number" value={form.tokenAmount} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Token Payment Type</label>
                <input name="tokenPaymentType" value={form.tokenPaymentType} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>First Amount</label>
                <input name="firstAmount" type="number" value={form.firstAmount} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>First Payment Type</label>
                <input name="firstPaymentType" value={form.firstPaymentType} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Transferred Amount</label>
                <input name="transferredAmount" type="number" value={form.transferredAmount} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Transferred Payment Type</label>
                <input name="transferredPaymentType" value={form.transferredPaymentType} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Loan Amount</label>
                <input name="loanAmount" type="number" value={form.loanAmount} onChange={handleChange} />
              </div>
              <div className="sell-form-group">
                <label>Total Amount</label>
                <input name="totalAmount" type="number" value={form.totalAmount} readOnly />
              </div>
              <div className="sell-form-group">
                <label>Remaining Amount</label>
                <input name="remainingAmount" type="number" value={form.remainingAmount} readOnly />
              </div>
            </div>

            <div className="sell-modal-actions">
              <button type="button" onClick={onClose} className="btn-cancel">Cancel</button>
              <button type="submit" disabled={loading} className="btn-sell">{loading ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPaymentModal;
