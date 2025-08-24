import React, { useState, useEffect } from "react";
import "./InvestmentPage.css";
import { getApiUrl } from "../../utils/api";

export default function InvestmentPage() {
  const [cars, setCars] = useState([]);
  const [expenditures, setExpenditures] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all cars and their expenditures
  useEffect(() => {
    fetchCarsData();
  }, []);

  const fetchCarsData = async () => {
    try {
      setLoading(true);
      
      // Fetch all cars using optimized pagination endpoint
      const carsResponse = await fetch(getApiUrl('cars?page=1&limit=1000&includePhotos=false'));
      if (!carsResponse.ok) throw new Error('Failed to fetch cars');
      const carsData = await carsResponse.json();
      const allCars = carsData.cars || carsData || [];
      // Map backend fields to expected frontend fields
      const mappedCars = allCars.map(car => ({
        ...car,
        is_sold: car.is_sold !== undefined ? car.is_sold : (car.sold !== undefined ? !!car.sold : false),
        sale_price: car.sale_price !== undefined ? car.sale_price : (car.sold_price !== undefined ? car.sold_price : null),
      }));
      setCars(mappedCars);

      // Fetch expenditures for each car
      const expendituresData = {};
      for (const car of allCars) {
        try {
          const expResponse = await fetch(getApiUrl(`expenditure/${car.id}`));
          if (expResponse.ok) {
            const expData = await expResponse.json();
            expendituresData[car.id] = expData;
          }
        } catch (error) {
          expendituresData[car.id] = [];
        }
      }
      setExpenditures(expendituresData);
      
    } catch (error) {
      console.error('Error fetching investment data:', error);
      setError('Failed to load investment data');
    } finally {
      setLoading(false);
    }
  };

  // Calculate investment metrics
  const calculateInvestmentMetrics = () => {
    let totalInvested = 0;
    let returnsGained = 0;
    let activeCars = 0;
    let soldCars = 0;
    let totalProfit = 0;
    let totalLoss = 0;

    cars.forEach(car => {
      const carPrice = parseFloat(car.price || 0);
      const carExpenditureObj = expenditures[car.id];
      let totalExpenditure = 0;
      if (carExpenditureObj && typeof carExpenditureObj === 'object' && Object.keys(carExpenditureObj).length > 0) {
        totalExpenditure =
          (parseFloat(carExpenditureObj.maintenance) || 0) +
          (parseFloat(carExpenditureObj.denting) || 0) +
          (parseFloat(carExpenditureObj.painting) || 0) +
          (parseFloat(carExpenditureObj.accessories) || 0) +
          (parseFloat(carExpenditureObj.machine) || 0);
      }
      const totalInvestment = carPrice + totalExpenditure;
      
      totalInvested += totalInvestment;

      if (car.is_sold) {
        soldCars++;
        const salePrice = parseFloat(car.sale_price || 0);
        const profit = salePrice - totalInvestment;
        returnsGained += profit;
        
        if (profit > 0) {
          totalProfit += profit;
        } else {
          totalLoss += Math.abs(profit);
        }
      } else {
        activeCars++;
      }
    });

    const avgROI = totalInvested > 0 ? ((returnsGained / totalInvested) * 100) : 0;

    return {
      totalInvested,
      returnsGained,
      activeCars,
      soldCars,
      totalProfit,
      totalLoss,
      avgROI,
      totalCars: cars.length
    };
  };

  const metrics = calculateInvestmentMetrics();

  // Refresh data
  const handleRefresh = () => {
    fetchCarsData();
  };

  if (loading) {
    return (
      <div className="investment-page">
        <div className="loading-container">
          <h2>Loading Investment Dashboard...</h2>
          <p>Fetching car data and calculating returns...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="investment-page">
        <div className="error-container">
          <h2>Error Loading Data</h2>
          <p>{error}</p>
          <button onClick={handleRefresh} className="inv-retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="investment-page">
      <div className="inv-header">
        <h1 className="inv-title">Investment Dashboard</h1>
        <button onClick={handleRefresh} className="inv-refresh-btn">
          🔄 Refresh Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="inv-summary-cards">
        <div className="inv-card">
          <h2>Total Invested</h2>
          <div className="inv-amount">₹{metrics.totalInvested.toLocaleString("en-IN")}</div>
          <p className="inv-subtitle">Car Price + Expenditures</p>
        </div>
        <div className="inv-card">
          <h2>Returns Gained</h2>
          <div className={`inv-amount ${metrics.returnsGained >= 0 ? 'green' : 'red'}`}>
            ₹{metrics.returnsGained.toLocaleString("en-IN")}
          </div>
          <p className="inv-subtitle">
            {metrics.returnsGained >= 0 ? 'Profit' : 'Loss'} from Sold Cars
          </p>
        </div>
        <div className="inv-card">
          <h2>Active Cars</h2>
          <div className="inv-amount blue">{metrics.activeCars}</div>
          <p className="inv-subtitle">Not Sold Yet</p>
        </div>
        <div className="inv-card">
          <h2>Average ROI</h2>
          <div className={`inv-amount ${metrics.avgROI >= 0 ? 'green' : 'red'}`}>
            {metrics.avgROI.toFixed(1)}%
          </div>
          <p className="inv-subtitle">On Sold Cars</p>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="inv-additional-metrics">
        <div className="inv-metric-row">
          <div className="inv-metric">
            <span className="metric-label">Total Cars:</span>
            <span className="metric-value">{metrics.totalCars}</span>
          </div>
          <div className="inv-metric">
            <span className="metric-label">Sold Cars:</span>
            <span className="metric-value">{metrics.soldCars}</span>
          </div>
          <div className="inv-metric">
            <span className="metric-label">Total Profit:</span>
            <span className="metric-value green">₹{metrics.totalProfit.toLocaleString("en-IN")}</span>
          </div>
          <div className="inv-metric">
            <span className="metric-label">Total Loss:</span>
            <span className="metric-value red">₹{metrics.totalLoss.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Cars Investment Table */}
      <div className="inv-table-section">
        <h2>Cars Investment Details</h2>
        <div className="inv-table-container">
          <table className="inv-table">
            <thead>
              <tr>
                <th>Car Name</th>
                <th>Purchase Price</th>
                <th>Expenditures</th>
                <th>Total Investment</th>
                <th>Sale Price</th>
                <th>Profit/Loss</th>
                <th>ROI %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {cars.length === 0 ? (
                <tr>
                  <td colSpan="8" className="no-data">
                    No cars found in the database.
                  </td>
                </tr>
              ) : (
                cars.map((car) => {
                  const carExpenditureObj = expenditures[car.id];
                  let totalExpenditure = 0;
                  if (carExpenditureObj && typeof carExpenditureObj === 'object' && Object.keys(carExpenditureObj).length > 0) {
                    totalExpenditure =
                      (parseFloat(carExpenditureObj.maintenance) || 0) +
                      (parseFloat(carExpenditureObj.denting) || 0) +
                      (parseFloat(carExpenditureObj.painting) || 0) +
                      (parseFloat(carExpenditureObj.accessories) || 0) +
                      (parseFloat(carExpenditureObj.machine) || 0);
                  }
                  const carPrice = parseFloat(car.price || 0);
                  const totalInvestment = carPrice + totalExpenditure;
                  const salePrice = parseFloat(car.sale_price || 0);
                  const profit = car.is_sold ? salePrice - totalInvestment : 0;
                  const roi = car.is_sold && totalInvestment > 0 ? ((profit / totalInvestment) * 100) : 0;

                  return (
                    <tr key={car.id}>
                      <td>
                        <div className="car-name-cell">
                          <strong>{
                            car.Brand && car.Model
                              ? `${car.Brand} ${car.Model}${car.year ? ' (' + car.year + ')' : ''}`
                              : car.Brand
                                ? `${car.Brand}${car.year ? ' (' + car.year + ')' : ''}`
                                : car.Model
                                  ? `${car.Model}${car.year ? ' (' + car.year + ')' : ''}`
                                  : car.year
                                    ? `${car.year}`
                                    : 'Unknown Car'
                          }</strong>
                          {car.regCode && <div className="car-reg">{car.regCode}</div>}
                        </div>
                      </td>
                      <td>₹{carPrice.toLocaleString("en-IN")}</td>
                      <td>₹{totalExpenditure.toLocaleString("en-IN")}</td>
                      <td>₹{totalInvestment.toLocaleString("en-IN")}</td>
                      <td>
                        {car.is_sold ? `₹${salePrice.toLocaleString("en-IN")}` : '-'}
                      </td>
                      <td>
                        {car.is_sold ? (
                          <span className={profit >= 0 ? 'green' : 'red'}>
                            ₹{profit.toLocaleString("en-IN")}
                          </span>
                        ) : '-'}
                      </td>
                      <td>
                        {car.is_sold ? (
                          <span className={roi >= 0 ? 'green' : 'red'}>
                            {roi.toFixed(1)}%
                          </span>
                        ) : '-'}
                      </td>
                      <td>
                        <span className={`inv-status ${car.is_sold ? 'sold' : 'active'}`}>
                          {car.is_sold ? 'Sold' : 'Active'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}