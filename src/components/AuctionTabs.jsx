import React, { useState, useEffect } from "react";
import "./AuctionTabs.css";
import { getApiUrl } from "../utils/api";

export default function AuctionTabs({ activeTab, onTabChange }) {
  const [carCounts, setCarCounts] = useState({
    total: 0,
    sold: 0
  });

    const tabs = [
      { key: "Live Cars", label: "Live Cars" },
      { key: "Buy Cars", label: "Buy Cars" },
      
    ];

  useEffect(() => {
    const fetchCarCounts = async () => {
      try {
        // Fetch Live Cars count (is_buy_car=0)
        const liveResponse = await fetch(getApiUrl('cars?page=1&limit=1&is_buy_car=0'));
        let liveCount = 0;
        if (liveResponse.ok) {
          const liveData = await liveResponse.json();
          liveCount = liveData.pagination ? liveData.pagination.total : liveData.cars?.length || 0;
        }

        // Fetch Buy Cars count (is_buy_car=1)
        const buyResponse = await fetch(getApiUrl('cars?page=1&limit=1&is_buy_car=1'));
        let buyCount = 0;
        if (buyResponse.ok) {
          const buyData = await buyResponse.json();
          buyCount = buyData.pagination ? buyData.pagination.total : buyData.cars?.length || 0;
        }

        
        setCarCounts({
          total: liveCount,
          available: buyCount
        });
      } catch (error) {
        console.error('Error fetching car counts:', error);
        // Fallback to localStorage if API fails
        const storedCars = JSON.parse(localStorage.getItem("cars")) || [];
        setCarCounts({
          total: storedCars.filter(car => car.is_buy_car === 0).length,
          available: storedCars.filter(car => car.is_buy_car === 1).length
        });
      }
    };

    fetchCarCounts();

    // Refresh counts every 30 seconds to keep them updated
    const interval = setInterval(fetchCarCounts, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleTabClick = (tabKey) => {
    if (onTabChange) {
      onTabChange(tabKey);
    }
  };

  return (
    <div className="auction-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`auction-tabs__tab${activeTab === tab.key ? " auction-tabs__tab--active" : ""}`}
          onClick={() => handleTabClick(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
