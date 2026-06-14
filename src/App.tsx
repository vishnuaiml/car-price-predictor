/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { DEFAULT_CAR_RECORDS, GeneralRegressionModel } from "./data/carData";
import PredictorForm from "./components/PredictorForm";
import TrainingVisualizer from "./components/TrainingVisualizer";
import DatasetTab from "./components/DatasetTab";
import PythonScriptViewer from "./components/PythonScriptViewer";
import InsightsEdu from "./components/InsightsEdu";
import { Car, GraduationCap, Cpu, FileCode, CheckCircle2, RefreshCw } from "lucide-react";

export default function App() {
  const [model, setModel] = useState<GeneralRegressionModel | null>(null);

  const handleModelTrained = (trainedModel: GeneralRegressionModel) => {
    setModel(trainedModel);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-500/20 selection:text-blue-900">
      
      {/* Top Notification Stripe */}
      <div className="bg-slate-900 text-slate-200 text-[11px] font-medium text-center py-2 px-4 shadow-sm border-b border-slate-950 tracking-wide select-none">
        🌿 Clean Minimalist ML Studio: Training a Ridge Resale Predictor utilizing real-world depreciation, specs, and brand goodwill
      </div>

      {/* Hero Header Section */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 border-b border-slate-250">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-100/70 text-[10px] font-bold text-blue-600 uppercase tracking-widest font-mono">
              <Cpu size={11} className="text-blue-600" />
              Machine Learning Task 3
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
              AutoValuate <span className="text-blue-600">ML</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-sans max-w-2xl">
              An interactive workshop to engineer brand goodwill, horsepower, and mileage features from resale CSV dataset, 
              fit multi-variable regularized Ridge weights, and copy production-ready Scikit-Learn pipelines.
            </p>
          </div>

          {/* Connected Data Status Badge */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm shrink-0 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Car size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider font-mono">Data Pipeline Active</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{DEFAULT_CAR_RECORDS.length} Preloaded Vehicles</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Dashboard Body Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* SECTION 1: INTERACTIVE PRICE PREDICTOR (Primary UI Intake) */}
        <section id="section-predictor" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
            <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] font-sans">1</span>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-sans">Interactive Price Predictor Engine</h2>
          </div>
          <p className="text-xs text-slate-450 max-w-3xl leading-relaxed">
            Adjust technical attributes or select an optimized preset vehicle templates. The slider values feed into 
            the currently trained regression coefficients to calculate the expected resale pricing breakdown live.
          </p>
          <PredictorForm model={model} />
        </section>

        {/* SECTION 2: TRAINING FLOW & PIPELINE (ML Training & Visualizer) */}
        <section id="section-pipeline" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
            <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] font-sans">2</span>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-sans">Model Training & Matplotlib Evaluation Plots</h2>
          </div>
          <p className="text-xs text-slate-450 max-w-3xl leading-relaxed">
            Customize holdout ratios, test split parameters, and Ridge L2 regularizer α values. Clicking the train button runs 
            the core matrix operations ($B = (Z^T Z + \alpha I)^{-1} Z^T y$) on normal equations and updates the coefficients immediately.
          </p>
          <TrainingVisualizer records={DEFAULT_CAR_RECORDS} onModelTrained={handleModelTrained} />
        </section>

        {/* SECTION 3: DATASET OVERVIEW (Table and Feature Augmentation explanation) */}
        <section id="section-dataset" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
            <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] font-sans">3</span>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-sans">Preprocessed Dataset & Engineered Features</h2>
          </div>
          <p className="text-xs text-slate-450 max-w-3xl leading-relaxed">
            Explore the raw and engineered columns. Because "Horsepower", "Mileage", and "Brand Goodwill" are not in the raw source dataset, 
            we apply domain expert heuristics to augment the records prior to sending them to the model training pipeline.
          </p>
          <DatasetTab records={DEFAULT_CAR_RECORDS} />
        </section>

        {/* SECTION 4: PYTHON RUNNABLE CODE EXPORT */}
        <section id="section-python" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
            <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] font-sans">4</span>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-sans">Production-Ready Python ML code</h2>
          </div>
          <p className="text-xs text-slate-450 max-w-3xl leading-relaxed">
            Download or copy the full documented Python script. It recreates this pipeline on your local machine using standard scientific libraries, 
            splitting the data, scaling columns, training Ridge and Random Forest regressions, and plotting Matplotlib charts.
          </p>
          <PythonScriptViewer />
        </section>

        {/* SECTION 5: EDUCATIONAL WORKFLOW GUIDE & CONCEPT EXPLANATIONS */}
        <section id="section-insights-education" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
            <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] font-sans">5</span>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-sans">Real-World Applications & Scientific Trade-Offs</h2>
          </div>
          <p className="text-xs text-slate-450 max-w-3xl leading-relaxed">
            Review the industrial standards for automotive appraisal algorithms. Observe why multi-variable regression is preferred 
            versus random forest models in financial underwriting where predictions require step-by-step risk audits.
          </p>
          <InsightsEdu />
        </section>

      </main>

      {/* Footer credits and details */}
      <footer className="bg-white border-t border-slate-200 mt-20 py-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans font-semibold">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-blue-600" />
            <span className="text-slate-500 text-left">Task 3 completed: Car Price Prediction with Ridge Machine Learning</span>
          </div>
          <p className="text-[11px] text-slate-350">
            Built using TypeScript, React 19, and Tailwind CSS. Customized with Clean Minimalism.
          </p>
        </div>
      </footer>
    </div>
  );
}
