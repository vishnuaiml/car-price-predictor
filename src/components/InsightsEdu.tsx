/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BookOpen, Scale, Award, TrendingUp, HelpCircle } from "lucide-react";

export default function InsightsEdu() {
  return (
    <div id="ml-education" className="space-y-6">
      
      {/* Real world App Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-3">
          <Award size={16} className="text-blue-600" />
          Real-World Applications of Price Prediction ML Models
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <h4 className="text-xs font-bold text-slate-850 uppercase tracking-widest font-sans">Automated Appraisals (Carvana, CarMax)</h4>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-sans">
              Platforms like Carvana use multi-variable regression and Gradient Boosted Decision Trees to instantly quote fair purchase prices. 
              Integrating regional market demand indices, historical depreciation parameters, and visual damage audits gives them low-variance margins.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <h4 className="text-xs font-bold text-slate-850 uppercase tracking-widest font-sans">Lease Portfolio Underwriting</h4>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-sans">
              Financial lenders underwrite car leases based on <strong>predicted residuals (residual value)</strong> at lease term completion. 
              Underestimating depreciation creates balance sheet deficits, while overestimating prevents competitive rate bidding. Residual values dictate lease monthly payments.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <h4 className="text-xs font-bold text-slate-850 uppercase tracking-widest font-sans">Fleet Lifecycle Liquidation</h4>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-sans">
              Enterprise auto businesses (Hertz, Avis) optimize the exact moment to retire and unload active rental inventories onto auction yards. 
              By feeding continuous disposal mileage, seasonal tourist demand, and model cycles to pricing models, they shield profits from extreme asset depreciation.
            </p>
          </div>
        </div>
      </div>

      {/* Model Selection and tradeoffs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-4">
          <Scale size={16} className="text-blue-600" />
          Model Trade-Offs: Linear Regression vs. Non-Linear Models
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-755 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-50 pb-1.5 font-sans">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Linear & Ridge Regression (This Application)
            </h4>
            <div className="space-y-2 text-xs text-slate-400 leading-relaxed">
              <p>
                <strong>Pro (Interpretability):</strong> Linear regression computes explicit feature weights (coefficients). 
                Each parameter's contribution adds up directly, satisfying rigorous risk auditing and explainability mandates (e.g. fair-lending acts).
              </p>
              <p>
                <strong>Pro (Low Asset Overhead):</strong> Ridge and Lasso solvers execute instantaneous, low-memory operations without requiring high-spec GPU infrastructure.
              </p>
              <p>
                <strong>Con (Additive Assumptions):</strong> Misses complex non-linear combinations (e.g., age is doubly compounding for luxury vehicles vs utility trucks) unless interaction terms (e.g. "Age × Showroom Price") are hardcoded.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-755 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-50 pb-1.5 font-sans">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Tree-based ensembles (Random Forest, XGBoost)
            </h4>
            <div className="space-y-2 text-xs text-slate-400 leading-relaxed font-sans">
              <p>
                <strong>Pro (Interacting Non-Linearities):</strong> Trees split features sequentially, easily grasping thresholds (e.g., depreciation rate curves flatten after year five, or double once past 100,000 km driven).
              </p>
              <p>
                <strong>Pro (Feature Robustness):</strong> Collinear values like showroom price, horsepower, and brand status do not destabilize the tree training process.
              </p>
              <p>
                <strong>Con (Black Box Drawbacks):</strong> Extrapolations outside the range of raw training boundaries fail entirely. Explaining individual predictions requires auxiliary frameworks like SHAP or LIME, adding operational complexity.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
