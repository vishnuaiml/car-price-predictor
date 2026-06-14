/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { CarRecord, RAW_CAR_DATA_CSV } from "../data/carData";
import { Search, SlidersHorizontal, Table, HelpCircle, Download, FileSpreadsheet, PlusCircle } from "lucide-react";

interface DatasetTabProps {
  records: CarRecord[];
}

export default function DatasetTab({ records }: DatasetTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<"all" | "car" | "bike">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter records based on search and vehicle type lookup
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesSearch = rec.Car_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            rec.Brand.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Bikes in this dataset have lower showroom prices, we can segment them
      const isRecordBike = rec.Present_Price < 3.8; // threshold of motorcycles
      const matchesType = 
        vehicleTypeFilter === "all" ||
        (vehicleTypeFilter === "car" && !isRecordBike) ||
        (vehicleTypeFilter === "bike" && isRecordBike);

      return matchesSearch && matchesType;
    });
  }, [records, searchTerm, vehicleTypeFilter]);

  // Handle pagination
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredRecords.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredRecords, currentPage]);

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;

  // Compute neat dataset stats
  const stats = useMemo(() => {
    if (records.length === 0) return { avgSelling: 0, avgPresent: 0, maxSelling: 0, totalCount: 0 };
    const avgSelling = records.reduce((sum, r) => sum + r.Selling_Price, 0) / records.length;
    const avgPresent = records.reduce((sum, r) => sum + r.Present_Price, 0) / records.length;
    const maxSelling = Math.max(...records.map((r) => r.Selling_Price));
    const carsCount = records.filter(r => r.Present_Price >= 3.8).length;
    const bikesCount = records.length - carsCount;

    return {
      avgSelling: avgSelling.toFixed(2),
      avgPresent: avgPresent.toFixed(2),
      maxSelling: maxSelling.toFixed(2),
      carsCount,
      bikesCount,
      totalCount: records.length,
    };
  }, [records]);

  // Download raw dataset
  const downloadCSV = () => {
    const element = document.createElement("a");
    const file = new Blob([RAW_CAR_DATA_CSV], { type: "text/csv" });
    element.href = URL.createObjectURL(file);
    element.download = "car_price_dataset.csv";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div id="dataset-tab-container" className="space-y-6">
      {/* Short Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Total Dataset Size</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalCount}</p>
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-550">
            <span className="font-semibold text-slate-700">{stats.carsCount}</span> cars / <span className="font-semibold text-slate-700">{stats.bikesCount}</span> bikes
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Avg Selling Price</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.avgSelling} <span className="text-xs">Lakh</span></p>
          <p className="text-[10px] text-slate-400 mt-1.5">Resale actual price average</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Avg Showroom Price</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{stats.avgPresent} <span className="text-xs">Lakh</span></p>
          <p className="text-[10px] text-slate-400 mt-1.5">Original purchase price average</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm col-span-2 lg:col-span-2">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest font-sans">Depreciation Factor</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl font-bold text-rose-500">
              {((1 - parseFloat(stats.avgSelling) / parseFloat(stats.avgPresent)) * 100).toFixed(1)}%
            </p>
            <span className="text-[11px] font-medium text-slate-400">average loss</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">Model targets this depreciation from vehicle metadata.</p>
        </div>
      </div>

      {/* Dataset Filter controls & Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Table size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Dataset Table Explorer</h3>
              <p className="text-xs text-slate-400">View features including imputed specs (HP, Mileage) and Brand Goodwill</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search name or brand..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-56 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <Search className="absolute left-2.5 top-2 py-0.5 text-slate-400" size={14} />
            </div>

            {/* Filter Toggle Buttons */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
              <button
                onClick={() => { setVehicleTypeFilter("all"); setCurrentPage(1); }}
                className={`px-3 py-1 rounded-md transition-all font-medium cursor-pointer ${
                  vehicleTypeFilter === "all" ? "bg-slate-900 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All
              </button>
              <button
                onClick={() => { setVehicleTypeFilter("car"); setCurrentPage(1); }}
                className={`px-3 py-1 rounded-md transition-all font-medium cursor-pointer ${
                  vehicleTypeFilter === "car" ? "bg-slate-900 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Cars
              </button>
              <button
                onClick={() => { setVehicleTypeFilter("bike"); setCurrentPage(1); }}
                className={`px-3 py-1 rounded-md transition-all font-medium cursor-pointer ${
                  vehicleTypeFilter === "bike" ? "bg-slate-900 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Bikes
              </button>
            </div>

            {/* Download Button */}
            <button
              onClick={downloadCSV}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-750 transition-all cursor-pointer"
            >
              <Download size={13} />
              <span>Get CSV</span>
            </button>
          </div>
        </div>

        {/* Real Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="px-5 py-3">Vehicle / Name</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3 text-right">Age (Year)</th>
                <th className="px-4 py-3 text-right">Showroom Price</th>
                <th className="px-4 py-3 text-right">Driven Kms</th>
                <th className="px-4 py-3 border-l border-slate-200 bg-blue-50/15 text-blue-800 font-bold text-center">Brand Goodwill</th>
                <th className="px-4 py-3 text-center">Fuel / HP</th>
                <th className="px-4 py-3 text-center text-slate-650">Transmission</th>
                <th className="px-5 py-3 text-right bg-emerald-50/25 text-emerald-850 font-bold">Resale (Lakh)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRecords.length > 0 ? (
                paginatedRecords.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-800 capitalize animate-none">
                       {r.Car_Name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 font-medium">
                      {r.Brand}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-600">
                      {r.Car_Age} yrs <span className="text-[10px] text-slate-350">({r.Year})</span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-850">
                      ₹{r.Present_Price.toFixed(2)} L
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-500">
                      {r.Driven_kms.toLocaleString()} km
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-200 bg-blue-55/5 text-center font-bold">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[11px]">
                        ★ {r.Brand_Goodwill.toFixed(1)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-slate-600">
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-slate-400 font-semibold">{r.Fuel_Type}</span>
                        <span className="font-mono text-[11px] text-slate-700">{r.Horsepower} HP</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        r.Transmission === "Manual" ? "bg-slate-100 text-slate-705" : "bg-blue-50 text-blue-700"
                      }`}>
                        {r.Transmission}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold bg-emerald-55/4 text-emerald-700">
                      ₹{r.Selling_Price.toFixed(2)} L
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-400 font-sans">
                    No vehicles match your search criteria. Try a different query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {filteredRecords.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-sans">
              Showing <span className="font-semibold text-slate-750">{Math.min(filteredRecords.length, (currentPage - 1) * itemsPerPage + 1)}</span> to{" "}
              <span className="font-semibold text-slate-750">{Math.min(filteredRecords.length, currentPage * itemsPerPage)}</span> of{" "}
              <span className="font-semibold text-slate-750">{filteredRecords.length}</span> records
            </span>

            <div className="flex gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed selection:bg-transparent"
              >
                Previous
              </button>
              <div className="flex items-center px-2 text-xs text-slate-500 font-sans">
                Page {currentPage} of {totalPages}
              </div>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed selection:bg-transparent"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feature Engineering Explanation Box */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2 font-sans">
          <HelpCircle size={14} className="text-blue-600" />
          Feature Engineering Focus: Brand Resale Goodwill
        </h4>
        <p className="text-xs text-slate-500 leading-relaxed mt-2 font-sans">
          This workspace augments the raw dataset columns by mapping the vehicle model to its <strong>Parent Brand manufacturer</strong>. 
          By looking at historical value retention (the ratio of <code className="bg-slate-100 px-1 py-0.2 rounded text-slate-800 font-bold">Selling_Price / Present_Price</code>), 
          the custom model defines a continuous <strong>Brand Goodwill Score (0 to 10)</strong>. Toyota features a score of <strong>8.8</strong> due to its bulletproof reliability, 
          leading to excellent value retention. On the other hand, cheaper bikes are assigned scores around <strong>6.0</strong> since they experience severe first-year depreciation rates on a relative basis.
          By combining this <strong>Goodwill Score</strong> with technical specs (<strong>Horsepower</strong> and <strong>Mileage</strong>), the regression model achieves far greater predictive coefficients than relying on raw categorical lists alone.
        </p>
      </div>
    </div>
  );
}
