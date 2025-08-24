import React, { useState, useEffect } from 'react';
import './ExpenditureManager.css';
import { getApiUrl } from '../../utils/api';

const ExpenditureManager = ({ carId, carData }) => {
  const [maintenance, setMaintenance] = useState(0);
  const [denting, setDenting] = useState(0);
  const [painting, setPainting] = useState(0);
  const [accessories, setAccessories] = useState(0);
  const [machine, setMachine] = useState(0);


  useEffect(() => {
    if (carId) fetchExpenditures();
    // eslint-disable-next-line
  }, [carId]);

  const fetchExpenditures = async () => {
    try {
  // Server exposes GET /api/expenditure/:car_id
  const response = await fetch(getApiUrl(`expenditure/${carId}`));
      if (response.ok) {
        const data = await response.json();
        setMaintenance(data.maintenance || 0);
        setDenting(data.denting || 0);
        setPainting(data.painting || 0);
        setAccessories(data.accessories || 0);
        setMachine(data.machine || 0);
      }
    } catch (error) {
      console.error('Error fetching expenditures', error);
    }
  };

  const handleSave = async () => {
    try {
      const data = { car_id: carId, maintenance, denting, painting, accessories, machine };
      const response = await fetch(getApiUrl('expenditure/add'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('Expenditures updated successfully!');
        fetchExpenditures();
      } else {
        alert('Failed to update expenditures');
      }
    } catch (error) {
      console.error('Error saving expenditures', error);
    }
  };

  const totalExpenditure = 
    parseFloat(maintenance || 0) +
    parseFloat(denting || 0) +
    parseFloat(painting || 0) +
    parseFloat(accessories || 0) +
    parseFloat(machine || 0);

  const carPrice = parseFloat(carData.price || 0);
  const totalInvestment = carPrice + totalExpenditure;

  return (
    <div className="expenditure-manager">
      <h3>Car Expenditure</h3>

      <div className="expense-grid">
        <label>Maintenance:</label>
        <input type="number" value={maintenance} onChange={e => setMaintenance(e.target.value)} />

        <label>Denting: </label>
        <input type="number" value={denting} onChange={e => setDenting(e.target.value)} />

        <label>Painting: </label>
        <input type="number" value={painting} onChange={e => setPainting(e.target.value)} />

        <label>Accessories: </label>
        <input type="number" value={accessories} onChange={e => setAccessories(e.target.value)} />

        <label>Machine: </label>
        <input type="number" value={machine} onChange={e => setMachine(e.target.value)} />
      </div>

      <div className="summary">
        <p><strong>Car Price:</strong> ₹{carPrice.toLocaleString()}</p>
        <p><strong>Total Expenditure:</strong> ₹{totalExpenditure.toLocaleString()}</p>
        <p><strong>Total Investment:</strong> ₹{totalInvestment.toLocaleString()}</p>
      </div>

      <button className="save-btn" onClick={handleSave}>Save Expenditures</button>
    </div>
  );
};

export default ExpenditureManager;
