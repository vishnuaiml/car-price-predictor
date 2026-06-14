/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { CarRecord, GeneralRegressionModel, trainTestSplit, ModelMetrics } from "../data/carData";
import { BrainCircuit, Settings, Play, RefreshCw, BarChart3, TrendingUp, Info } from "lucide-react";

interface TrainingVisualizerProps {
  records: CarRecord[];
  onModelTrained: (model: GeneralRegressionModel) => void;
}

export default function TrainingVisualizer({ records, onModelTrained }: TrainingVisualizerProps) {
  // Pre-selected parameters
  const [testSplit, setTestSplit] = useState<number>(20); // default 20% test split
  const [alpha, setAlpha] = useState<number>(0.5); // Ridge regularizer lambda
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    "Present_Price",
    "Driven_kms",
    "Car_Age",
    "Brand_Goodwill",
    "Horsepower",
    "Mileage",
    "Owner",
    "Fuel_Type_Diesel",
    "Fuel_Type_CNG",
    "Selling_type_Individual",
    "Transmission_Manual"
  ]);

  const [isTraining, setIsTraining] = useState(false);
  const [trainedMetrics, setTrainedMetrics] = useState<ModelMetrics | null>(null);
  const [activeModel, setActiveModel] = useState<GeneralRegressionModel | null>(null);
  const [testSet, setTestSet] = useState<CarRecord[]>([]);
  const [tooltipData, setTooltipData] = useState<{ x: number; y: number; content: string } | null>(null);

  const availableFeatures = [
    { id: "Present_Price", name: "Showroom Price (Lakhs)", desc: "Ex-showroom baseline pricing" },
    { id: "Driven_kms", name: "Kms Driven", desc: "Cumulative vehicle usage" },
    { id: "Car_Age", name: "Vehicle Age", desc: "Years since manufacture" },
    { id: "Brand_Goodwill", name: "Brand Goodwill Score", desc: "Resale price retention power" },
    { id: "Horsepower", name: "Horsepower (HP)", desc: "Inferred manufacturer engine output" },
    { id: "Mileage", name: "Mileage (km/l)", desc: "Inferred fuel economy rating" },
    { id: "Owner", name: "Previous Owners", desc: "Number of prior titles" },
    { id: "Fuel_Type_Diesel", name: "Fuel: Diesel", desc: "Diesel dummy variable" },
    { id: "Fuel_Type_CNG", name: "Fuel: CNG", desc: "CNG dummy variable" },
    { id: "Selling_type_Individual", name: "Seller: Individual", desc: "Individual owner selling" },
    { id: "Transmission_Manual", name: "Gearbox: Manual", desc: "Manual gearbox selector" }
  ];

  // Train model trigger
  const runTrainingPipeline = () => {
    setIsTraining(true);
    
    // Animate a short "fitting weights..." to give training realistic weight
    setTimeout(() => {
      const { train, test } = trainTestSplit(records, testSplit / 100);
      const model = new GeneralRegressionModel(selectedFeatures);
      
      model.fit(train, alpha);
      const evalMetrics = model.evaluate(test);

      setActiveModel(model);
      setTrainedMetrics(evalMetrics);
      setTestSet(test);
      onModelTrained(model);
      setIsTraining(false);
    }, 850);
  };

  // Run automatically on load to ensure there is a pre-trained model on startup
  useEffect(() => {
    if (records.length > 0 && !activeModel) {
      runTrainingPipeline();
    }
  }, [records]);

  // Handle Feature Toggle
  const toggleFeature = (fId: string) => {
    if (selectedFeatures.includes(fId)) {
      // Must have at least one feature
      if (selectedFeatures.length > 1) {
        setSelectedFeatures(selectedFeatures.filter(f => f !== fId));
      }
    } else {
      setSelectedFeatures([...selectedFeatures, fId]);
    }
  };

  // Convert coefficients into horizontal plot scale elements
  const coefPlotData = useMemo(() => {
    if (!trainedMetrics) return [];
    
    const formatted = Object.entries(trainedMetrics.coefs).map(([name, val]) => {
      // Human friendly display
      const featureObj = availableFeatures.find(f => f.id === name);
      const coefficientValue = Number(val);
      return {
        key: name,
        label: featureObj ? featureObj.name : name,
        value: coefficientValue,
        abs: Math.abs(coefficientValue)
      };
    });

    // Sort by absolute influence
    return formatted.sort((a, b) => b.abs - a.abs);
  }, [trainedMetrics]);

  // Actual vs Predicted Plot calculation
  const scatterPlotData = useMemo(() => {
    if (!activeModel || testSet.length === 0) return [];
    
    return testSet.map((rec, id) => {
      const actual = rec.Selling_Price;
      const predicted = activeModel.predictRecord(rec);
      const residual = actual - predicted;
      
      return {
        id,
        name: rec.Car_Name,
        actual,
        predicted,
        residual
      };
    });
  }, [activeModel, testSet]);

  const maxVal = useMemo(() => {
    if (scatterPlotData.length === 0) return 30;
    const vals = scatterPlotData.map(d => Math.max(d.actual, d.predicted));
    return Math.min(36, Math.max(...vals, 10));
  }, [scatterPlotData]);

  return (
    <div id="ml-pipeline" className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* Configuration Column */}
      <div className="xl:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Settings size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Hyperparameters</h3>
              <p className="text-[11px] text-slate-400 font-sans font-medium">Configure splitting & regularization</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Split Size Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-650 mb-1.5 font-sans">
                <span>Holdout Split (Test Ratio)</span>
                <span className="font-mono text-blue-600 font-bold">{testSplit}% Test</span>
              </div>
              <input
                type="range"
                min="10"
                max="40"
                step="5"
                value={testSplit}
                onChange={(e) => setTestSplit(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>90% Train / 10% Test</span>
                <span>60% Train / 40% Test</span>
              </div>
            </div>

            {/* Generalization penalty slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-650 mb-1.5 font-sans">
                <span>Ridge Penalty (α Alpha)</span>
                <span className="font-mono text-blue-600 font-bold">{alpha.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="5.0"
                step="0.05"
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-sans mt-0.5">
                <span className="font-medium hover:text-slate-505 cursor-help" title="Low penalty: matches Standard OLS regression. Closer fit on training data but risky overfitting.">No Penalty (α=0.0)</span>
                <span className="font-medium hover:text-slate-550 cursor-help" title="High penalty: strong feature convergence, shrinking model weights to suppress variance.">High Penalty (α=5.0)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Selector Selection */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <BrainCircuit size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Select Features</h3>
              <p className="text-[11px] text-slate-400 font-sans font-medium">Pick variables to feed into regression</p>
            </div>
          </div>

          <div className="space-y-2 max-h-[295px] overflow-y-auto pr-1">
            {availableFeatures.map((feat) => {
              const active = selectedFeatures.includes(feat.id);
              return (
                <button
                  key={feat.id}
                  onClick={() => toggleFeature(feat.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between transition-all cursor-pointer ${
                    active
                      ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                  id={`feature-${feat.id}`}
                >
                  <div className="font-sans">
                    <p className={`font-semibold ${active ? "text-white" : "text-slate-800"}`}>{feat.name}</p>
                    <p className={`text-[10px] mt-0.5 ${active ? "text-blue-100" : "text-slate-450"}`}>{feat.desc}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    active ? "border-white bg-blue-500 text-white" : "border-slate-300 bg-slate-50"
                  }`}>
                    {active && <span className="text-[9px] font-bold">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            onClick={runTrainingPipeline}
            disabled={isTraining}
            className={`w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              isTraining
                ? "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            }`}
            id="btn-train-model"
          >
            {isTraining ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Fitting Regression Weights...</span>
              </>
            ) : (
              <>
                <Play size={14} />
                <span>Fit Ridge Model (Train)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Model Dashboard Evaluation Column */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* Evaluation Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Evaluation Score (R²)</span>
              <TrendingUp size={14} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {trainedMetrics ? (trainedMetrics.r2 * 100).toFixed(1) : "0.0"}%
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-sans font-medium">Variance explained on test holdout.</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Mean Abs Error (MAE)</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {trainedMetrics ? `₹${trainedMetrics.mae.toFixed(2)}` : "₹0.00"} <span className="text-xs">L</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-sans font-medium">Average predictive distance error.</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Root Mean Sq Error (RMSE)</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {trainedMetrics ? `₹${trainedMetrics.rmse.toFixed(2)}` : "₹0.00"} <span className="text-xs">L</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-sans font-medium font-semibold">Standard deviation of residuals.</p>
          </div>

          <div className="bg-slate-905 border border-slate-900 bg-slate-900 rounded-xl p-4 text-white">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Solver Status</span>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-mono font-bold text-slate-200">READY (COEFS OK)</span>
            </div>
            <p className="text-[9px] text-slate-400 font-mono mt-1.5">Intercept: {trainedMetrics ? trainedMetrics.intercept.toFixed(3) : "N/A"}</p>
          </div>
        </div>

        {/* Plotting visual charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Chart 1: Actual vs Predicted Scatter */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-sans">Matplotlib Visual: Actual vs Predicted</h4>
                <p className="text-[11px] text-slate-400">Y=X dotted line displays absolute 100% precision</p>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[10px] font-bold text-blue-700 font-mono">TEST SET</span>
            </div>

            {/* SVG drawing area */}
            <div className="w-full aspect-[4/3] min-h-[220px] bg-slate-50 rounded-lg p-2 relative group overflow-visible">
              
              {/* Dynamic Tooltip */}
              {tooltipData && (
                <div
                  className="absolute bg-slate-900/95 text-white px-3 py-2 rounded-lg text-[10px] font-sans shadow-lg max-w-[200px] z-20 pointer-events-none transform -translate-x-1/2 -translate-y-12 border border-slate-800 transition-all font-medium whitespace-nowrap"
                  style={{ left: `${tooltipData.x}%`, top: `${tooltipData.y}%` }}
                >
                  {tooltipData.content}
                </div>
              )}

              {scatterPlotData.length > 0 ? (
                <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="10" y1="90" x2="95" y2="90" stroke="#cbd5e1" strokeWidth="0.4" />
                  <line x1="10" y1="10" x2="10" y2="90" stroke="#cbd5e1" strokeWidth="0.4" />
                  
                  {/* Grid background dashes */}
                  <line x1="10" y1="70" x2="95" y2="70" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="10" y1="50" x2="95" y2="50" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="10" y1="30" x2="95" y2="30" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="30" y1="10" x2="30" y2="90" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="50" y1="10" x2="50" y2="90" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="70" y1="10" x2="70" y2="90" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />
                  <line x1="90" y1="10" x2="90" y2="90" stroke="#e2e8f0" strokeWidth="0.2" strokeDasharray="1" />

                  {/* Diagnonal Target Helper y = x */}
                  <line 
                    x1="12" 
                    y1="88" 
                    x2="92" 
                    y2="12" 
                    stroke="#ef4444" 
                    strokeWidth="0.75" 
                    strokeDasharray="1" 
                  />

                  {/* Plot Scatter Dots */}
                  {scatterPlotData.map((d, index) => {
                    // Safe mapping
                    const mappedX = 12 + (d.actual / maxVal) * 80;
                    const mappedY = 88 - (d.predicted / maxVal) * 76;

                    // Bound checks to avoid plotting coordinates out of SVG canvas
                    if (mappedX < 10 || mappedX > 99 || mappedY < 5 || mappedY > 95) return null;

                    return (
                      <circle
                        key={d.id}
                        cx={mappedX}
                        cy={mappedY}
                        r="1.8"
                        className="fill-blue-600 hover:fill-blue-550 hover:r-2.5 transition-all duration-150 cursor-crosshair stroke-white stroke-[0.3]"
                        onMouseEnter={() => {
                          setTooltipData({
                            x: mappedX,
                            y: mappedY,
                            content: `🚙 ${d.name.toUpperCase()}\nActual: ₹${d.actual.toFixed(2)}L\nPred: ₹${d.predicted.toFixed(2)}L\nError: ₹${d.residual.toFixed(2)}L`
                          });
                        }}
                        onMouseLeave={() => setTooltipData(null)}
                      />
                    );
                  })}
                  
                  {/* Axis helper labels in SVG boundary */}
                  <text x="52" y="96" textAnchor="middle" className="text-[3px] fill-slate-500 font-medium font-sans">Actual Prices (Lakhs)</text>
                  <text x="4" y="50" textAnchor="middle" transform="rotate(-90 4 50)" className="text-[3px] fill-slate-500 font-medium font-sans">Predicted Prices (Lakhs)</text>
                  
                  {/* Origin indicators */}
                  <text x="12" y="93" textAnchor="middle" className="text-[2.5px] fill-slate-400 font-mono">0L</text>
                  <text x="92" y="93" textAnchor="middle" className="text-[2.5px] fill-slate-400 font-mono">{maxVal.toFixed(0)}L</text>
                  <text x="8" y="88" textAnchor="end" className="text-[2.5px] fill-slate-400 font-mono">0L</text>
                  <text x="8" y="12" textAnchor="end" className="text-[2.5px] fill-slate-400 font-mono">{maxVal.toFixed(0)}L</text>
                </svg>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-sans">
                  No model parameters calculated
                </div>
              )}
            </div>
            
            {/* Legend info */}
            <div className="flex justify-between items-center mt-3 text-[10px] text-slate-400 px-1 border-t border-slate-100 pt-2.5 font-sans">
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-600"></span> Vehicles (Test Set)</span>
              <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 bg-red-500 border-t border-dashed"></span> Ideal y = x Fit</span>
            </div>
          </div>

          {/* Chart 2: Standardized Coefficients Impact (Feature Importance) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-sans">Relative Feature Influence (Weights)</h4>
              <p className="text-[11px] text-slate-400 mb-4 font-sans">Positive weights push prices up; negative values penalize price</p>
            </div>

            {coefPlotData.length > 0 ? (
              <div className="space-y-2 max-h-[225px] overflow-y-auto pr-1">
                {coefPlotData.map((c) => {
                  const isPositive = c.value >= 0;
                  // Calculate absolute percentage for scaling bar sizes
                  const maxAbs = Math.max(...coefPlotData.map(d => Math.abs(d.value)));
                  const pct = Math.min(100, (Math.abs(c.value) / (maxAbs || 1)) * 100);

                  return (
                    <div key={c.key} className="flex flex-col text-[11px]">
                       <div className="flex justify-between text-slate-600 mb-0.5 font-medium">
                        <span className="font-sans">{c.label}</span>
                        <span className={`font-mono text-[10px] font-bold ${isPositive ? "text-emerald-600" : "text-rose-500"}`}>
                          {isPositive ? "+" : ""}{c.value.toFixed(3)}
                        </span>
                      </div>
                      
                      {/* Bar visualization */}
                      <div className="w-full h-2 bg-slate-50 border border-slate-100 rounded-full overflow-hidden relative">
                        <div 
                          className={`h-full absolute top-0 transition-all ${
                            isPositive ? "bg-emerald-500/80 left-0" : "bg-rose-400/80 right-0"
                          }`}
                          style={{
                            width: `${pct}%`,
                            left: isPositive ? "0" : "auto",
                            right: !isPositive ? "0" : "auto"
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-slate-400 text-xs font-sans">
                Model training required
              </div>
            )}

            <div className="flex gap-2 items-center justify-end text-[9px] text-slate-400 mt-3 pt-2 border-t border-slate-50 font-sans">
              <span className="inline-block w-2 H-2 rounded bg-emerald-500"></span> Positive Coefficient
              <span className="inline-block w-2 H-2 rounded bg-rose-400"></span> Negative Penalty
            </div>
          </div>
        </div>

        {/* Feature Scaling & Normalization Insight */}
        <div className="p-4 bg-blue-50/40 border border-blue-100/70 rounded-xl flex items-start gap-3">
          <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs font-sans text-blue-900 leading-relaxed">
            <h5 className="font-bold">A Note on Preprocessing & Mathematical Robustness</h5>
            <p className="mt-1">
              Linear/Ridge models depend heavily on <strong>standardizing the feature space</strong> (z-score normalization). 
              Features like <code className="bg-blue-50/80 text-blue-700 px-1 py-0.2 rounded font-bold font-mono">Driven_kms</code> scale into thousands, whereas 
              <code className="bg-blue-50/80 text-blue-700 px-1 py-0.2 rounded font-bold font-mono">Present_Price</code> is logged in units of Lakhs. 
              The custom ML solver standardizes inputs subtractively with training means and standard deviations, ensuring 
              features do not dominate the mathematical convergence of weights. The coefficients plotted represent the unstandardized 
              equations back-mapped to let user inputs translate to prices directly.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
