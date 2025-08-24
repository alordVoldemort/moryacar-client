import React, { useEffect, useState } from "react";
import FilterBar from "./components/FilterBar";
import AuctionTabs from "./components/AuctionTabs";
import CarList from "./components/CarList";
import AllCarsList from "./components/AllCarsList";
import LiveCarList from "./components/LiveCar/LiveCarList";
import { useParams, Route, Routes, useNavigate, useLocation } from "react-router-dom";
import UnifiedNav from "./components/Navbar/UnifiedNav";
import AddCar from "./components/AddCar/AddCar";
import CarDetailPage from "./components/CarDetails/CarDetailpage";
import InvestmentPage from "./components/InvestmentPage/InvestmentPage";
import Login from "./components/Login";
import PrivateRoute from "./components/PrivateRoute";
import Reports from "./components/Reports";
import SoldCars from "./components/SoldCars/SoldCars";
import "./App.css";

function CarDetailWrapper() {
  const { carId } = useParams();
  
  // No need to pass car data - CarDetailPage will fetch it using the carId from useParams
  return <CarDetailPage />;
}

function HomePage() {
  const [activeTab, setActiveTab] = useState("Live Cars");
  const [filters, setFilters] = useState({});
  const [filteredCarCount, setFilteredCarCount] = useState(0);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  return (
    <div className="content-wrapper">
      <FilterBar 
        onFiltersChange={handleFiltersChange} 
        carCount={filteredCarCount}
      />
      <AuctionTabs activeTab={activeTab} onTabChange={handleTabChange} />
      {activeTab === "Buy Cars" ? (
        <CarList filters={filters} />
      ) : activeTab === "Live Cars" ? (
        <LiveCarList filters={filters} />
      ) : (
        <AllCarsList 
          filters={filters} 
          onCarCountChange={setFilteredCarCount}
        />
      )}
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuth = !!localStorage.getItem("auth");

  // Redirect to login if not authenticated and not already on login page
  useEffect(() => {
    if (!isAuth && location.pathname !== "/login") {
      navigate("/login", { replace: true });
    }
  }, [isAuth, location.pathname, navigate]);

  return (
    <div className="app">
      {isAuth && <UnifiedNav />}
      <div className="app-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <HomePage />
              </PrivateRoute>
            }
          />
          <Route 
            path="/AddCar" 
            element={
              <PrivateRoute>
                <div className="content-wrapper">
                  <AddCar />
                </div>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/CarDetails/:carId" 
            element={
              <PrivateRoute>
                <div className="content-wrapper">
                  <CarDetailWrapper />
                </div>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/investmentPage" 
            element={
              <PrivateRoute>
                <div className="content-wrapper">
                  <InvestmentPage />
                </div>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <PrivateRoute>
                <div className="content-wrapper">
                  <Reports />
                </div>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/sold-cars" 
            element={
              <PrivateRoute>
                <div className="content-wrapper">
                  <SoldCars />
                </div>
              </PrivateRoute>
            } 
          />
          {/* Redirect any unknown routes to home */}
          <Route 
            path="*" 
            element={
              <PrivateRoute>
                <HomePage />
              </PrivateRoute>
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;




