import React, { useState, useEffect } from "react";
import { 
  FaFileExcel, 
  FaFilePdf, 
  FaCar, 
  FaMoneyBillWave, 
  FaChartLine, 
  FaDownload,
  FaSync,
  FaCalendarAlt,
  FaFilter
} from "react-icons/fa";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import "./Reports.css";
import { getApiUrl } from "../../utils/api";

export default function Reports() {
  const [cars, setCars] = useState([]);
  const [expenditures, setExpenditures] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchReportsData();
  }, []);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      
      // Fetch all cars using optimized pagination endpoint
      const carsResponse = await fetch(getApiUrl('cars?page=1&limit=1000&includePhotos=false'));
      if (!carsResponse.ok) throw new Error('Failed to fetch cars');
      const carsData = await carsResponse.json();
      const allCars = carsData.cars || carsData || [];
      setCars(allCars);

      // Fetch expenditures for each car
      const expendituresData = {};
      for (const car of allCars) {
        try {
          const expResponse = await fetch(getApiUrl(`cars/${car.id}/expenditures`));
          if (expResponse.ok) {
            const expData = await expResponse.json();
            // Normalize to an array. Some endpoints return a single object (latest record)
            // while others may return an array. Ensure code later can safely use array methods.
            expendituresData[car.id] = Array.isArray(expData) ? expData : (expData ? [expData] : []);
          } else {
            expendituresData[car.id] = [];
          }
        } catch (error) {
          expendituresData[car.id] = [];
        }
      }
      setExpenditures(expendituresData);
      
    } catch (error) {
      console.error('Error fetching reports data:', error);
      setError('Failed to load reports data');
    } finally {
      setLoading(false);
    }
  };

  // Filter cars by date range
  const getFilteredCars = () => {
    if (!dateFilter.startDate && !dateFilter.endDate) return cars;
    
    return cars.filter(car => {
      const carDate = new Date(car.created_at || car.purchase_date || new Date());
      const start = dateFilter.startDate ? new Date(dateFilter.startDate) : new Date('1900-01-01');
      const end = dateFilter.endDate ? new Date(dateFilter.endDate) : new Date();
      
      return carDate >= start && carDate <= end;
    });
  };

  // Calculate summary statistics
  const calculateSummary = () => {
    const filteredCars = getFilteredCars();
    let totalInvestment = 0;
    let totalExpenditures = 0;
    let totalRevenue = 0;
    let totalProfit = 0;
    let soldCars = 0;
    let activeCars = 0;

    filteredCars.forEach(car => {
      const carPrice = parseFloat(car.price || 0);
      const carExpenditures = expenditures[car.id] || [];
      const carExpenditure = carExpenditures.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      const investment = carPrice + carExpenditure;
      
      totalInvestment += investment;
      totalExpenditures += carExpenditure;

      if (car.is_sold) {
        soldCars++;
        const salePrice = parseFloat(car.sale_price || 0);
        totalRevenue += salePrice;
        totalProfit += (salePrice - investment);
      } else {
        activeCars++;
      }
    });

    return {
      totalCars: filteredCars.length,
      totalInvestment,
      totalExpenditures,
      totalRevenue,
      totalProfit,
      soldCars,
      activeCars,
      avgROI: totalInvestment > 0 ? ((totalProfit / totalInvestment) * 100) : 0
    };
  };

  // Generate Cars Report Data
  const generateCarsReportData = () => {
    const filteredCars = getFilteredCars();
    return filteredCars.map(car => {
      const carExpenditures = expenditures[car.id] || [];
      const totalExpenditure = carExpenditures.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      const carPrice = parseFloat(car.price || 0);
      const totalInvestment = carPrice + totalExpenditure;
      const salePrice = parseFloat(car.sale_price || 0);
      const profit = car.is_sold ? salePrice - totalInvestment : 0;
      const roi = car.is_sold && totalInvestment > 0 ? ((profit / totalInvestment) * 100) : 0;

      return {
        'Car Name': car.name || car.model || 'Unknown',
        'Purchase Price': `₹${carPrice.toLocaleString('en-IN')}`,
        'Total Expenditure': `₹${totalExpenditure.toLocaleString('en-IN')}`,
        'Total Investment': `₹${totalInvestment.toLocaleString('en-IN')}`,
        'Sale Price': car.is_sold ? `₹${salePrice.toLocaleString('en-IN')}` : 'Not Sold',
        'Profit/Loss': car.is_sold ? `₹${profit.toLocaleString('en-IN')}` : 'Pending',
        'ROI %': car.is_sold ? `${roi.toFixed(2)}%` : 'Pending',
        'Status': car.is_sold ? 'Sold' : 'Active',
        'Purchase Date': car.created_at ? new Date(car.created_at).toLocaleDateString('en-IN') : 'N/A'
      };
    });
  };

  // Generate Expenditures Report Data
  const generateExpendituresReportData = () => {
    const expendituresData = [];
    const filteredCars = getFilteredCars();
    
    filteredCars.forEach(car => {
      const carExpenditures = expenditures[car.id] || [];
      carExpenditures.forEach(exp => {
        expendituresData.push({
          'Car Name': car.name || car.model || 'Unknown',
          'Category': exp.category || 'General',
          'Description': exp.description || 'N/A',
          'Amount': `₹${parseFloat(exp.amount || 0).toLocaleString('en-IN')}`,
          'Date': exp.date ? new Date(exp.date).toLocaleDateString('en-IN') : 'N/A'
        });
      });
    });
    
    return expendituresData;
  };

  // Generate Investment Report Data
  const generateInvestmentReportData = () => {
    const summary = calculateSummary();
    return [
      { 'Metric': 'Total Cars', 'Value': summary.totalCars },
      { 'Metric': 'Active Cars', 'Value': summary.activeCars },
      { 'Metric': 'Sold Cars', 'Value': summary.soldCars },
      { 'Metric': 'Total Investment', 'Value': `₹${summary.totalInvestment.toLocaleString('en-IN')}` },
      { 'Metric': 'Total Expenditures', 'Value': `₹${summary.totalExpenditures.toLocaleString('en-IN')}` },
      { 'Metric': 'Total Revenue', 'Value': `₹${summary.totalRevenue.toLocaleString('en-IN')}` },
      { 'Metric': 'Total Profit/Loss', 'Value': `₹${summary.totalProfit.toLocaleString('en-IN')}` },
      { 'Metric': 'Average ROI', 'Value': `${summary.avgROI.toFixed(2)}%` }
    ];
  };

  // Export to Excel
  const exportToExcel = (reportType) => {
    try {
      let data = [];
      let fileName = '';

      switch (reportType) {
        case 'cars':
          data = generateCarsReportData();
          fileName = `Cars_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
          if (data.length === 0) {
            alert('No cars data available to export');
            return;
          }
          break;
        case 'expenditures':
          data = generateExpendituresReportData();
          fileName = `Expenditures_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
          if (data.length === 0) {
            alert('No expenditures data available to export');
            return;
          }
          break;
        case 'investment':
          data = generateInvestmentReportData();
          fileName = `Investment_Summary_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
          if (data.length === 0) {
            alert('No investment data available to export');
            return;
          }
          break;
        default:
          alert('Invalid report type');
          return;
      }

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Report');
      XLSX.writeFile(wb, fileName);
      alert(`Excel file exported successfully as ${fileName}`);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting to Excel. Please try again.');
    }
  };

  // Export to PDF
  const exportToPDF = (reportType) => {
    try {
      const doc = new jsPDF();
      const today = new Date().toLocaleDateString('en-IN');
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('Morya Cars Business Report', 20, 20);
      
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${today}`, 20, 30);

      let data = [];
      let title = '';

      switch (reportType) {
        case 'cars':
          title = 'Cars Report';
          data = generateCarsReportData();
          if (data.length === 0) {
            alert('No cars data available to export');
            return;
          }
          break;
        case 'expenditures':
          title = 'Expenditures Report';
          data = generateExpendituresReportData();
          if (data.length === 0) {
            alert('No expenditures data available to export');
            return;
          }
          break;
        case 'investment':
          title = 'Investment Summary Report';
          data = generateInvestmentReportData();
          if (data.length === 0) {
            alert('No investment data available to export');
            return;
          }
          break;
        default:
          alert('Invalid report type');
          return;
      }

      // Report title
      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text(title, 20, 45);

      // Add summary information
      const summary = calculateSummary();
      doc.setFontSize(10);
      doc.text(`Total Cars: ${summary.totalCars} | Active: ${summary.activeCars} | Sold: ${summary.soldCars}`, 20, 55);

      // Add data as text (simple format)
      let yPosition = 70;
      doc.setFontSize(8);
      doc.setTextColor(60, 60, 60);

      // Add headers
      if (data.length > 0) {
        const headers = Object.keys(data[0]);
        const headerText = headers.join(' | ');
        doc.text(headerText, 20, yPosition);
        yPosition += 10;

        // Add separator line
        doc.line(20, yPosition, 190, yPosition);
        yPosition += 10;

        // Add data rows
        data.forEach((row, index) => {
          if (yPosition > 280) { // Check if we need a new page
            doc.addPage();
            yPosition = 20;
          }
          
          const rowText = headers.map(header => {
            const value = String(row[header] || '');
            return value.length > 15 ? value.substring(0, 15) + '...' : value;
          }).join(' | ');
          
          doc.text(rowText, 20, yPosition);
          yPosition += 8;
        });
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
        doc.text('Generated by Morya Cars Management System', 20, doc.internal.pageSize.height - 10);
      }

      // Save with proper filename
      const fileName = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      alert(`PDF exported successfully as ${fileName}`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const summary = calculateSummary();

  if (loading) {
    return (
      <div className="reports-page">
        <div className="loading-container">
          <FaSync className="loading-icon" />
          <h2>Loading Reports...</h2>
          <p>Fetching data from database...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-page">
        <div className="error-container">
          <h2>Error Loading Reports</h2>
          <p>{error}</p>
          <button onClick={fetchReportsData} className="retry-btn">
            <FaSync /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1 className="reports-title">
          <FaChartLine className="title-icon" />
          Business Reports Dashboard
        </h1>
        <button onClick={fetchReportsData} className="refresh-btn">
          <FaSync /> Refresh Data
        </button>
      </div>

      {/* Date Filter */}
      <div className="date-filter-section">
        <div className="filter-header">
          <FaFilter className="filter-icon" />
          <h3>Filter Reports by Date Range</h3>
        </div>
        <div className="date-inputs">
          <div className="date-group">
            <label>
              <FaCalendarAlt /> Start Date:
            </label>
            <input
              type="date"
              value={dateFilter.startDate}
              onChange={(e) => setDateFilter(prev => ({ ...prev, startDate: e.target.value }))}
            />
          </div>
          <div className="date-group">
            <label>
              <FaCalendarAlt /> End Date:
            </label>
            <input
              type="date"
              value={dateFilter.endDate}
              onChange={(e) => setDateFilter(prev => ({ ...prev, endDate: e.target.value }))}
            />
          </div>
          <button 
            onClick={() => setDateFilter({ startDate: '', endDate: '' })}
            className="clear-filter-btn"
          >
            Clear Filter
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon cars">
            <FaCar />
          </div>
          <div className="card-content">
            <h3>Total Cars</h3>
            <p className="metric-value">{summary.totalCars}</p>
            <span className="metric-subtitle">Active: {summary.activeCars} | Sold: {summary.soldCars}</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon investment">
            <FaMoneyBillWave />
          </div>
          <div className="card-content">
            <h3>Total Investment</h3>
            <p className="metric-value">₹{summary.totalInvestment.toLocaleString('en-IN')}</p>
            <span className="metric-subtitle">Including expenditures</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon profit">
            <FaChartLine />
          </div>
          <div className="card-content">
            <h3>Total Profit/Loss</h3>
            <p className={`metric-value ${summary.totalProfit >= 0 ? 'positive' : 'negative'}`}>
              ₹{summary.totalProfit.toLocaleString('en-IN')}
            </p>
            <span className="metric-subtitle">ROI: {summary.avgROI.toFixed(2)}%</span>
          </div>
        </div>
      </div>

      {/* Report Cards */}
      <div className="report-cards">
        {/* Cars Report */}
        <div className="report-card">
          <div className="card-header">
            <FaCar className="report-icon" />
            <h2>Cars Report</h2>
          </div>
          <p>Complete overview of all cars with investment and profit details</p>
          <div className="export-buttons">
            <button 
              onClick={() => exportToExcel('cars')}
              className="export-btn excel"
            >
              <FaFileExcel /> Export to Excel
            </button>
            <button 
              onClick={() => exportToPDF('cars')}
              className="export-btn pdf"
            >
              <FaFilePdf /> Export to PDF
            </button>
          </div>
        </div>

        {/* Expenditures Report */}
        <div className="report-card">
          <div className="card-header">
            <FaMoneyBillWave className="report-icon" />
            <h2>Expenditures</h2>
          </div>
          <p>Detailed breakdown of all expenditures by car and category</p>
          <div className="export-buttons">
            <button 
              onClick={() => exportToExcel('expenditures')}
              className="export-btn excel"
            >
              <FaFileExcel /> Export to Excel
            </button>
            <button 
              onClick={() => exportToPDF('expenditures')}
              className="export-btn pdf"
            >
              <FaFilePdf /> Export to PDF
            </button>
          </div>
        </div>

        {/* Investment Summary Report */}
        <div className="report-card">
          <div className="card-header">
            <FaChartLine className="report-icon" />
            <h2>Investment</h2>
          </div>
          <p>Business performance metrics and financial overview</p>
          <div className="export-buttons">
            <button 
              onClick={() => exportToExcel('investment')}
              className="export-btn excel"
            >
              <FaFileExcel /> Export to Excel
            </button>
            <button 
              onClick={() => exportToPDF('investment')}
              className="export-btn pdf"
            >
              <FaFilePdf /> Export to PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
