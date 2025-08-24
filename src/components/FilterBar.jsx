import React, { useState, useEffect, useCallback } from "react";
import { X, ChevronDown } from "lucide-react";
import { carBrands } from "../utils/carBrands";
import "./FilterBar.css";

// Simplified FilterBar: controlled inputs, explicit APPLY/CLEAR, debounced search, normalized payload
export default function FilterBar({ onFiltersChange, carCount = 0, cars = [] }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const blank = {
    make: [],
    makeModel: [],
    bodyType: [],
    rtoCities: [],
    makeYear: { min: null, max: null },
    kmDriven: { min: null, max: null },
    fuelType: [],
    owner: [],
    transmission: [],
    price: { min: null, max: null },
  };

  const [state, setState] = useState(blank);

  const numeric = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

  const normalizeForEmit = useCallback((s, st) => ({
    searchQuery: (s || "").trim(),
    make: Array.isArray(st.make) ? st.make : [],
    makeModel: Array.isArray(st.makeModel) ? st.makeModel : [],
    bodyType: Array.isArray(st.bodyType) ? st.bodyType : [],
    rtoCities: Array.isArray(st.rtoCities) ? st.rtoCities.filter(Boolean) : [],
    makeYear: { min: numeric(st.makeYear.min), max: numeric(st.makeYear.max) },
    kmDriven: { min: numeric(st.kmDriven.min), max: numeric(st.kmDriven.max) },
    fuelType: Array.isArray(st.fuelType) ? st.fuelType : [],
    owner: Array.isArray(st.owner) ? st.owner : [],
    transmission: Array.isArray(st.transmission) ? st.transmission : [],
    price: { min: numeric(st.price.min), max: numeric(st.price.max) },
  }), []);

  // Debounce search and emit normalized payload
  useEffect(() => {
    const t = setTimeout(() => {
      if (onFiltersChange) onFiltersChange(normalizeForEmit(search, state));
    }, 300);
    return () => clearTimeout(t);
  }, [search, state, normalizeForEmit, onFiltersChange]);

  const toggleOpen = () => setOpen((v) => !v);

  const setArrayToggle = (key, value) => {
    setState((s) => {
      const arr = Array.isArray(s[key]) ? s[key] : [];
      return { ...s, [key]: arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value] };
    });
  };

  const setRange = (key, field, value) => setState((s) => ({ ...s, [key]: { ...s[key], [field]: value } }));

  const clearAll = () => {
    setState(blank);
    setSearch("");
    if (onFiltersChange) onFiltersChange(normalizeForEmit("", blank));
    setOpen(false);
  };

  const apply = () => {
    if (onFiltersChange) onFiltersChange(normalizeForEmit(search, state));
    setOpen(false);
  };

  const brandOptions = carBrands.map((b) => b.brand);
  const fuelOptions = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
  const ownerOptions = ["1st Owner", "2nd Owner", "3rd Owner", "4th Owner", "5+ Owners"];
  const rtoOptions = Array.from(new Set(cars.map((c) => c.registrationPlace).filter(Boolean)));

  const activeCount = () => {
    let c = 0;
    Object.keys(state).forEach((k) => {
      const v = state[k];
      if (Array.isArray(v)) c += v.length;
      else if (v && (v.min !== null || v.max !== null)) c += 1;
    });
    if (search && search.trim().length) c += 1;
    return c;
  };

  return (
    <>
      <div className="filter-bar">
        <input className="filter-bar__search" placeholder="Search cars" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="filter-bar__chip" onClick={toggleOpen}>{activeCount() > 0 ? `${activeCount()} Filters` : 'Filters'}</button>
      </div>

      {open && (
        <div className="filter-overlay">
          <div className="filter-popup">
            <div className="filter-header">
              <button onClick={toggleOpen} className="back-button"><ChevronDown className="rotate-90" size={20} /></button>
              <h2 className="filter-title">All Filters</h2>
              <button onClick={toggleOpen} className="close-button"><X size={20} /></button>
            </div>

            <div className="filter-content">
              <div className="filter-sections">
                <div className="filter-section">
                  <h3 className="filter-section-title">Brand</h3>
                  <div className="filter-section-content">
                    {brandOptions.map((b) => (
                      <label key={b} className="checkbox-label"><input type="checkbox" checked={state.make.includes(b)} onChange={() => setArrayToggle('make', b)} /> <span>{b}</span></label>
                    ))}
                  </div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Brand & Model</h3>
                  <div className="filter-section-content brand-model-filter">
                    {carBrands.map((brand) => (
                      <div key={brand.brand} className="brand-block">
                        <div className="brand-header"><strong>{brand.brand}</strong></div>
                        <div className="model-list">
                          {brand.models.map((m) => {
                            const label = `${brand.brand} ${m}`;
                            return (
                              <label key={label} className="checkbox-label"><input type="checkbox" checked={state.makeModel.includes(label)} onChange={() => setArrayToggle('makeModel', label)} /> <span>{m}</span></label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">RTO Cities</h3>
                  <div className="filter-section-content">
                    <input className="filter-input" placeholder="Enter RTO city" value={state.rtoCities[0] || ''} onChange={(e)=> setState(s => ({...s, rtoCities: [e.target.value]}))} />
                    <div className="small-helpers">{rtoOptions.slice(0,8).map(r => (<button key={r} type="button" className="chip" onClick={() => setArrayToggle('rtoCities', r)}>{r}</button>))}</div>
                  </div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Make Year</h3>
                  <div className="filter-section-content">
                    <input type="number" className="range-input" placeholder="From Year" value={state.makeYear.min ?? ''} onChange={e => setRange('makeYear','min', e.target.value)} />
                    <input type="number" className="range-input" placeholder="To Year" value={state.makeYear.max ?? ''} onChange={e => setRange('makeYear','max', e.target.value)} />
                  </div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Km Driven</h3>
                  <div className="filter-section-content">
                    <input type="number" className="range-input" placeholder="Min KM" value={state.kmDriven.min ?? ''} onChange={e => setRange('kmDriven','min', e.target.value)} />
                    <input type="number" className="range-input" placeholder="Max KM" value={state.kmDriven.max ?? ''} onChange={e => setRange('kmDriven','max', e.target.value)} />
                  </div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Fuel Type</h3>
                  <div className="filter-section-content">{fuelOptions.map(f => (<label key={f} className="checkbox-label"><input type="checkbox" checked={state.fuelType.includes(f)} onChange={() => setArrayToggle('fuelType', f)} /> <span>{f}</span></label>))}</div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Owner</h3>
                  <div className="filter-section-content">{ownerOptions.map(o => (<label key={o} className="checkbox-label"><input type="checkbox" checked={state.owner.includes(o)} onChange={() => setArrayToggle('owner', o)} /> <span>{o}</span></label>))}</div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Transmission</h3>
                  <div className="filter-section-content"><label className="checkbox-label"><input type="checkbox" checked={state.transmission.includes('Automatic')} onChange={()=> setArrayToggle('transmission','Automatic')} /> <span>Automatic</span></label><label className="checkbox-label"><input type="checkbox" checked={state.transmission.includes('Manual')} onChange={()=> setArrayToggle('transmission','Manual')} /> <span>Manual</span></label></div>
                </div>

                <div className="filter-section">
                  <h3 className="filter-section-title">Price</h3>
                  <div className="filter-section-content">
                    <input type="number" className="range-input" placeholder="Min Price" value={state.price.min ?? ''} onChange={e => setRange('price','min', e.target.value)} />
                    <input type="number" className="range-input" placeholder="Max Price" value={state.price.max ?? ''} onChange={e => setRange('price','max', e.target.value)} />
                  </div>
                </div>

              </div>
            </div>

            <div className="filter-footer">
              <div className="cars-found"><span className="cars-count">{carCount}</span> <span className="cars-text">Cars Found</span></div>
              <button className="clear-button" onClick={clearAll}>CLEAR ALL</button>
              <button className="apply-button" onClick={apply}>APPLY</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
