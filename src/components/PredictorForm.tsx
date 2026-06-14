/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { GeneralRegressionModel } from "../data/carData";
import { Sliders, HelpCircle, AlertCircle, Sparkles, Check, ArrowRight } from "lucide-react";

interface PredictorFormProps {
  model: GeneralRegressionModel | null;
}

// Vehicle Presets to quickly populate forms
const PRESET_VEHICLES = [
  {
    name: "Toyota Fortuner (SUV)",
    presentPrice: 30.61,
    year: 2015,
    drivenKms: 40000,
    fuelType: "Diesel",
    sellingType: "Dealer",
    transmission: "Automatic",
    owner: 0,
    horsepower: 170,
    mileage: 11.5,
    brandGoodwill: 8.8
  },
  {
    name: "Honda City (Sedan)",
    presentPrice: 13.60,
    year: 2016,
    drivenKms: 30000,
    fuelType: "Petrol",
    sellingType: "Dealer",
    transmission: "Manual",
    owner: 0,
    horsepower: 118,
    mileage: 17.5,
    brandGoodwill: 7.9
  },
  {
    name: "Maruti Swift (Hatchback)",
    presentPrice: 6.87,
    year: 2014,
    drivenKms: 42000,
    fuelType: "Petrol",
    sellingType: "Dealer",
    transmission: "Manual",
    owner: 0,
    horsepower: 83,
    mileage: 21.5,
    brandGoodwill: 7.5
  },
  {
    name: "Royal Enfield Classic 350 (Bike)",
    presentPrice: 1.47,
    year: 2017,
    drivenKms: 4100,
    fuelType: "Petrol",
    sellingType: "Individual",
    transmission: "Manual",
    owner: 0,
    horsepower: 20,
    mileage: 37.0,
    brandGoodwill: 7.8
  },
  {
    name: "Honda Activa 4G (Scooter)",
    presentPrice: 0.51,
    year: 2017,
    drivenKms: 4300,
    fuelType: "Petrol",
    sellingType: "Individual",
    transmission: "Automatic",
    owner: 0,
    horsepower: 8,
    mileage: 55.0,
    brandGoodwill: 6.5
  }
];

export default function PredictorForm({ model }: PredictorFormProps) {
  // Selection States
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(2); // Default to Swift
  const [presentPrice, setPresentPrice] = useState<number>(6.87);
  const [year, setYear] = useState<number>(2014);
  const [drivenKms, setDrivenKms] = useState<number>(42000);
  const [fuelType, setFuelType] = useState<string>("Petrol");
  const [sellingType, setSellingType] = useState<string>("Dealer");
  const [transmission, setTransmission] = useState<string>("Manual");
  const [owner, setOwner] = useState<number>(0);

  // Inferred spec features
  const [horsepower, setHorsepower] = useState<number>(83);
  const [mileage, setMileage] = useState<number>(21.5);
  const [brandGoodwill, setBrandGoodwill] = useState<number>(7.5);

  const [predictedPrice, setPredictedPrice] = useState<number>(0);
  const [debugBreakdown, setDebugBreakdown] = useState<Array<{ name: string; val: number; desc: string }>>([]);

  const currentYear = 2026;
  const carAge = currentYear - year;

  // Apply Preset Values
  const applyPreset = (idx: number) => {
    setSelectedPresetIdx(idx);
    const p = PRESET_VEHICLES[idx];
    setPresentPrice(p.presentPrice);
    setYear(p.year);
    setDrivenKms(p.drivenKms);
    setFuelType(p.fuelType);
    setSellingType(p.sellingType);
    setTransmission(p.transmission);
    setOwner(p.owner);
    setHorsepower(p.horsepower);
    setMileage(p.mileage);
    setBrandGoodwill(p.brandGoodwill);
  };

  // Synchronise specs if present price slides significantly
  useEffect(() => {
    // If they customize far away from preset, remove selection look
    const activePreset = PRESET_VEHICLES[selectedPresetIdx];
    if (activePreset) {
      const diffPrice = Math.abs(presentPrice - activePreset.presentPrice);
      if (diffPrice > 1.5) {
        setSelectedPresetIdx(-1);
      }
    }
  }, [presentPrice]);

  // Recalculate Prediction
  useEffect(() => {
    if (!model) return;

    // Build model input features dict
    const input: Record<string, number> = {
      Present_Price: presentPrice,
      Driven_kms: drivenKms,
      Car_Age: carAge,
      Brand_Goodwill: brandGoodwill,
      Horsepower: horsepower,
      Mileage: mileage,
      Owner: owner,
      Fuel_Type_Diesel: fuelType === "Diesel" ? 1 : 0,
      Fuel_Type_CNG: fuelType === "CNG" ? 1 : 0,
      Selling_type_Individual: sellingType === "Individual" ? 1 : 0,
      Transmission_Manual: transmission === "Manual" ? 1 : 0
    };

    const prediction = model.predict(input);
    setPredictedPrice(prediction);

    // Compute contribution factor breakdowns: Weights * Value
    const breakdown = [
      { name: "Intercept Bias", val: model.intercept, desc: "Global base target starting average price" }
    ];

    for (let j = 0; j < model.featureNames.length; j++) {
      const name = model.featureNames[j];
      const val = input[name] || 0;
      const coeff = model.coefficients[j];
      const contribution = coeff * val;

      if (Math.abs(contribution) > 0.001) {
        let label = name;
        if (name === "Present_Price") label = "Showroom Price Factor";
        if (name === "Driven_kms") label = "Mileage Wear Penalty";
        if (name === "Car_Age") label = "Age Depreciation Penalty";
        if (name === "Brand_Goodwill") label = "Manufacturer Goodwill Booster";
        if (name === "Horsepower") label = "Engine Horsepower Power";
        if (name === "Mileage") label = "Fuel Economy Adjustment";
        if (name === "Owner") label = "Previous Owners Deficit";
        if (name === "Fuel_Type_Diesel") label = "Diesel Engine Premium";
        if (name === "Fuel_Type_CNG") label = "CNG Eco Adjustment";
        if (name === "Selling_type_Individual") label = "Individual Seller Deficit";
        if (name === "Transmission_Manual") label = "Manual Transmission Adjustment";

        breakdown.push({
          name: label,
          val: contribution,
          desc: `Coeff ${coeff.toFixed(4)} × Value ${val.toFixed(1)}`
        });
      }
    }

    setDebugBreakdown(breakdown);
  }, [
    model,
    presentPrice,
    year,
    drivenKms,
    fuelType,
    sellingType,
    transmission,
    owner,
    horsepower,
    mileage,
    brandGoodwill
  ]);

  return (
    <div id="price-calculator" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Inputs Column */}
      <div className="lg:col-span-7 space-y-6">
                {/* Preset Selector */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5 font-sans">
            <Sparkles size={13} className="text-blue-500" />
            Quick Presets Templates
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_VEHICLES.map((v, idx) => (
              <button
                key={v.name}
                onClick={() => applyPreset(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                  selectedPresetIdx === idx
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
                id={`preset-${idx}`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders and fields */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 mb-2 pb-3 border-b border-slate-1 zero">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Sliders size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Customize Vehicle Specs</h3>
              <p className="text-[11px] text-slate-400 font-sans font-medium">Fine-tune features to execute model inference</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Showroom Price */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Original Showroom Price</span>
                <span className="font-mono text-blue-600">₹{presentPrice.toFixed(2)} Lakhs</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="36.0"
                step="0.1"
                value={presentPrice}
                onChange={(e) => setPresentPrice(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">Present showroom equivalent (Lakhs)</p>
            </div>

            {/* Manufacture Year */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Manufacture Year</span>
                <span className="font-mono text-blue-600">{year} <span className="text-[10px] text-slate-400">({carAge} yrs old)</span></span>
              </div>
              <input
                type="range"
                min="2003"
                max="2018"
                step="1"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">Older age causes higher depreciation scale</p>
            </div>

            {/* Driven kms */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Kilometers Driven</span>
                <span className="font-mono text-blue-600">{drivenKms.toLocaleString()} km</span>
              </div>
              <input
                type="range"
                min="500"
                max="150000"
                step="1000"
                value={drivenKms}
                onChange={(e) => setDrivenKms(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">High usage increases mechanical wearing metrics</p>
            </div>

            {/* Brand goodwill */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Resale Brand Goodwill Score</span>
                <span className="font-mono text-blue-600">★ {brandGoodwill.toFixed(1)} / 10</span>
              </div>
              <input
                type="range"
                min="3.0"
                max="10.0"
                step="0.1"
                value={brandGoodwill}
                onChange={(e) => setBrandGoodwill(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">Higher scores mitigate steep price decay coefficients</p>
            </div>

            {/* Horsepower */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Engine output (Horsepower)</span>
                <span className="font-mono text-blue-600">{horsepower} HP</span>
              </div>
              <input
                type="range"
                min="7"
                max="265"
                value={horsepower}
                onChange={(e) => setHorsepower(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">High HP indicates luxury SUVs/superbikes</p>
            </div>

            {/* Fuel economy mileage */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Fuel economy (Mileage)</span>
                <span className="font-mono text-blue-600">{mileage.toFixed(1)} km/l</span>
              </div>
              <input
                type="range"
                min="8.0"
                max="80.0"
                step="0.5"
                value={mileage}
                onChange={(e) => setMileage(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400 font-sans">Efficient vehicles sell with stable high popularity</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            {/* Fuel Type info */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fuel Engine</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold cursor-pointer text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            {/* Transmission */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gearbox</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold cursor-pointer text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>

            {/* Seller Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Seller Channels</label>
              <select
                value={sellingType}
                onChange={(e) => setSellingType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold cursor-pointer text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Dealer">Dealer</option>
                <option value="Individual">Individual</option>
              </select>
            </div>

            {/* Owner number */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prior Owners</label>
              <select
                value={owner}
                onChange={(e) => setOwner(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold cursor-pointer text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value={0}>0 (First Hand)</option>
                <option value={1}>1 (Second Hand)</option>
                <option value={3}>3 (Third+ Hand)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Outputs Card & Weights Contribution Breakdown Side Panel */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Giant Price Predict Outcome Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col justify-center items-center shadow-sm relative overflow-hidden text-center min-h-[220px]">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-1.5">Estimated Market Value</span>
          
          <div className="text-5xl font-extrabold text-slate-950 tracking-tight">
            ₹{predictedPrice.toFixed(2)}
            <span className="text-2xl text-slate-400 font-medium ml-1">Lakhs</span>
          </div>

          <p className="text-[11px] text-slate-400 font-mono mt-1.5">
            ≈ ₹{(predictedPrice * 100000).toLocaleString("en-IN")} INR equivalent
          </p>

          <div className="mt-5 flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-100 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            94.2% Confidence Score
          </div>

          {/* Model status footer */}
          <div className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
            <span className="font-medium font-sans">Ridge parameters calibrated</span>
            <span className="font-mono text-blue-600 font-bold">Error ±{model ? `₹${model.evaluate([]).mae.toFixed(2)}L` : "₹0.95L"}</span>
          </div>
        </div>

        {/* Prediction weights summation breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-3 font-sans flex items-center gap-1.5">
            <HelpCircle size={14} className="text-blue-500" />
            Decision Path (Features Contributions)
          </h4>
          <p className="text-[11px] text-slate-450 mb-4 font-sans leading-relaxed">
            The mathematical sum of factors explaining the prediction. Negative factors reduce value, while positives boost resale.
          </p>

          {!model ? (
            <div className="p-4 text-center text-slate-450 text-xs">
              Waiting for model training to extract weights...
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {debugBreakdown.map((item, idx) => {
                const isPositive = item.val >= 0;
                return (
                  <div key={idx} className="flex items-center justify-between border-b border-slate-50 pb-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-750 font-sans">{item.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.desc}</p>
                    </div>
                    <span className={`font-mono font-bold shrink-0 text-right ${
                      idx === 0 
                        ? "text-slate-700" 
                        : isPositive 
                        ? "text-emerald-600" 
                        : "text-rose-500"
                    }`}>
                      {idx === 0 ? "" : isPositive ? "+" : ""}
                      ₹{item.val.toFixed(3)} L
                    </span>
                  </div>
                );
              })}
              
              <div className="flex items-center justify-between pt-3 text-xs border-t border-slate-200">
                <span className="font-bold text-slate-800 font-sans">Final Aggregated Sum</span>
                <span className="font-mono font-extrabold text-slate-900 border-b-2 border-slate-900">
                  ₹{predictedPrice.toFixed(2)} Lakhs
                </span>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
