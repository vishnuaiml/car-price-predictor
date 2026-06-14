/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Copy, Check, Download, FileCode, Play, Terminal } from "lucide-react";

export default function PythonScriptViewer() {
  const [copied, setCopied] = useState(false);

  const pythonCode = `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# 1. Load the Dataset
# Save the provided dataset into 'car_data.csv' and load:
try:
    df = pd.read_csv('car_data.csv')
    print("Dataset loaded successfully! Shape:", df.shape)
except FileNotFoundError:
    print("Error: 'car_data.csv' not found. Creating a synthetic sample...")
    # Creating a small synthetic subset for fallback execution
    data = {
        'Car_Name': ['ritz', 'sx4', 'ciaz', 'wagon r', 'swift', 'fortuner', 'innova'],
        'Year': [2014, 2013, 2017, 2011, 2014, 2015, 2017],
        'Selling_Price': [3.35, 4.75, 7.25, 2.85, 4.60, 23.00, 18.00],
        'Present_Price': [5.59, 9.54, 9.85, 4.15, 6.87, 30.61, 19.77],
        'Driven_kms': [27000, 43000, 6900, 5200, 42450, 40000, 15000],
        'Fuel_Type': ['Petrol', 'Diesel', 'Petrol', 'Petrol', 'Diesel', 'Diesel', 'Diesel'],
        'Selling_type': ['Dealer', 'Dealer', 'Dealer', 'Dealer', 'Dealer', 'Dealer', 'Dealer'],
        'Transmission': ['Manual', 'Manual', 'Manual', 'Manual', 'Manual', 'Automatic', 'Automatic'],
        'Owner': [0, 0, 0, 0, 0, 0, 0]
    }
    df = pd.DataFrame(data)

# 2. Preprocessing & Advanced Feature Engineering
# Let's map vehicles to their brand groups
def get_brand(name):
    name_lower = name.lower()
    if 'royal enfield' in name_lower or 'bullet' in name_lower or 'thunder' in name_lower:
        return 'Royal Enfield'
    elif 'ktm' in name_lower:
        return 'KTM'
    elif 'bajaj' in name_lower or 'pulsar' in name_lower or 'avenger' in name_lower:
        return 'Bajaj'
    elif 'tvs' in name_lower or 'apache' in name_lower:
        return 'TVS'
    elif 'hero' in name_lower or 'splender' in name_lower:
        return 'Hero'
    elif 'honda' in name_lower or 'activa' in name_lower or 'cb' in name_lower:
        return 'Honda Bike' if 'activa' in name_lower or 'cb' in name_lower else 'Honda'
    elif 'toyota' in name_lower or 'fortuner' in name_lower or 'innova' in name_lower or 'corolla' in name_lower:
        return 'Toyota'
    elif 'hyundai' in name_lower or 'i20' in name_lower or 'i10' in name_lower or 'verna' in name_lower:
        return 'Hyundai'
    elif 'suzuki' in name_lower or 'swift' in name_lower or 'ciaz' in name_lower or 'wagon r' in name_lower or 'alto' in name_lower:
        return 'Maruti Suzuki'
    else:
        # Default fallback brands
        return 'Maruti Suzuki' if present_price_fallback(name_lower) else 'Honda Bike'

def present_price_fallback(name):
    # Helper to check if name corresponds to a typical car
    car_keywords = ['ritz', 'sx4', 'ciaz', 'wagon', 'swift', 'brezza', 'cross', 'ertiga', 'dzire', 'alto', 'baleno', 'omni', 'fortuner', 'innova', 'corolla', 'etios', 'camry', 'creta', 'elantra', 'verna', 'i20', 'i10', 'eon', 'xcent', 'city', 'brio', 'amaze', 'jazz']
    return any(kw in name for kw in car_keywords)

df['Brand'] = df['Car_Name'].apply(get_brand)

# Calculate Brand Resale Goodwill Score based on Value Retention (Selling_Price / Present_Price)
# In real world, brand equity drastically decreases depreciation curves.
brand_retention = df.groupby('Brand').apply(lambda x: (x['Selling_Price'] / x['Present_Price']).median()).to_dict()
# Normalize or assign score [0-10]
df['Brand_Goodwill'] = df['Brand'].map(brand_retention) * 10
# Fill missing with standard default median
df['Brand_Goodwill'] = df['Brand_Goodwill'].fillna(7.0)

# Impute Vehicle Specs (Horsepower & Mileage) based on knowledge dictionary
def impute_specs(row):
    name = row['Car_Name'].lower()
    price = row['Present_Price']
    
    # Simple rule-based expert system for specs imputation
    is_bike = price < 3.8
    if is_bike:
        if 'royal enfield' in name:
            return pd.Series([22, 35]) # [HP, Mileage]
        elif 'ktm' in name:
            return pd.Series([32, 30])
        elif 'bajaj' in name:
            return pd.Series([18, 55])
        else:
            return pd.Series([10, 50])
    else:
        if 'fortuner' in name or 'land cruiser' in name:
            return pd.Series([170, 11])
        elif 'innova' in name:
            return pd.Series([150, 13])
        elif 'city' in name or 'verna' in name:
            return pd.Series([119, 17])
        elif 'swift' in name or 'i20' in name or 'brio' in name:
            return pd.Series([85, 19])
        elif 'alto' in name or 'eon' in name:
            return pd.Series([55, 23])
        else:
            return pd.Series([90, 18])

df[['Horsepower', 'Mileage']] = df.apply(impute_specs, axis=1)

# Feature engineering: vehicle age
df['Car_Age'] = 2026 - df['Year']

print("Engineered features preview:\\n", df[['Car_Name', 'Car_Age', 'Brand_Goodwill', 'Horsepower', 'Mileage']].head())

# 3. Handle Categorical Encoding (One-Hot Encoding)
# Fuel_Type: Petrol/Diesel/CNG, Selling_type: Dealer/Individual, Transmission: Manual/Automatic
df_encoded = pd.get_dummies(df, columns=['Fuel_Type', 'Selling_type', 'Transmission'], drop_first=True)

# 4. Prepare Features and Target Variables
# Select engineered numerical columns for regression
features = [
    'Present_Price', 'Driven_kms', 'Car_Age', 'Brand_Goodwill', 
    'Horsepower', 'Mileage', 'Owner'
]
# Append generated categorical columns
cat_cols = [col for col in df_encoded.columns if 'Fuel_Type_' in col or 'Selling_type_' in col or 'Transmission_' in col]
features.extend(cat_cols)

X = df_encoded[features]
y = df_encoded['Selling_Price']

# 5. Train / Test Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 6. Feature Scaling (Standardization)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# 7. Model Training: Ridge Regression & Random Forest Comparison
# Linear Regression (Ridge) is simple and interpretable
ridge_model = Ridge(alpha=1.0)
ridge_model.fit(X_train_scaled, y_train)
y_pred_ridge = ridge_model.predict(X_test_scaled)

# Random Forest is highly capable of non-linear interactions (e.g. Price cap vs physical specs)
rf_model = RandomForestRegressor(n_estimators=100, random_state=42)
rf_model.fit(X_train, y_train) # Random Forest doesn't strictly need scaled features
y_pred_rf = rf_model.predict(X_test)

# 8. Model Evaluation
print("\\n--- RIDGE REGRESSION EVALUATION ---")
print("R2 Score:", r2_score(y_test, y_pred_ridge))
print("Mean Absolute Error (MAE):", mean_absolute_error(y_test, y_pred_ridge))
print("Mean Squared Error (MSE):", mean_squared_error(y_test, y_pred_ridge))
print("Root Mean Squared Error (RMSE):", np.sqrt(mean_squared_error(y_test, y_pred_ridge)))

print("\\n--- RANDOM FOREST EVALUATION ---")
print("R2 Score:", r2_score(y_test, y_pred_rf))
print("MAE:", mean_absolute_error(y_test, y_pred_rf))
print("RMSE:", np.sqrt(mean_squared_error(y_test, y_pred_rf)))

# 9. Plotting Visualizations (Matplotlib)
plt.figure(figsize=(12, 5))

# Plot 1: Actual vs Predicted
plt.subplot(1, 2, 1)
plt.scatter(y_test, y_pred_rf, color='#3b82f6', alpha=0.7, edgecolors='black')
plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], 'r--', lw=2)
plt.title('Random Forest: Actual vs Predicted Prices')
plt.xlabel('Actual Price (Lakhs)')
plt.ylabel('Predicted Price (Lakhs)')
plt.grid(True, linestyle=':', alpha=0.6)

# Plot 2: Feature Importance
plt.subplot(1, 2, 2)
importances = rf_model.feature_importances_
indices = np.argsort(importances)[::-1]
plt.barh(range(len(features)), importances[indices][::-1], align='center', color='#10b981')
plt.yticks(range(len(features)), [features[i] for i in indices][::-1])
plt.title('Random Forest Feature Importance')
plt.xlabel('Relative Importance')
plt.grid(True, linestyle=':', alpha=0.6)

plt.tight_layout()
plt.savefig('model_evaluation.png', dpi=300)
print("\\nPlot saved as 'model_evaluation.png'.")
plt.show()
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const element = document.createElement("a");
    const file = new Blob([pythonCode], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "car_price_prediction_ml.py";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div id="python-script-viewer" className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-55/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <FileCode size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 font-sans">Runnable Python Pipeline</h3>
            <p className="text-xs text-slate-400 font-sans">Full ML pipeline using Pandas, Scikit-learn & Matplotlib</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
            id="btn-copy-py"
          >
            {copied ? (
              <>
                <Check size={14} className="text-blue-400" />
                <span className="text-blue-400">Copied</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Code</span>
              </>
            )}
          </button>

          {/* Download Button */}
          <button
            onClick={downloadFile}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all cursor-pointer"
            id="btn-download-py"
          >
            <Download size={14} />
            <span>Download .py</span>
          </button>
        </div>
      </div>

      {/* Terminal Block */}
      <div className="flex items-center gap-2 px-4 py-2 bg-slate-950 text-xs font-mono text-slate-500 border-b border-slate-900/60 select-none">
        <Terminal size={14} className="text-blue-400" />
        <span>car_price_prediction_ml.py</span>
        <div className="ml-auto flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-slate-800"></div>
          <div className="w-2 h-2 rounded-full bg-slate-800"></div>
          <div className="w-2 h-2 rounded-full bg-slate-800"></div>
        </div>
      </div>

      {/* Code Text Area */}
      <div className="p-4 bg-slate-950 overflow-x-auto max-h-[420px] font-mono text-xs leading-relaxed text-slate-300">
        <pre className="whitespace-pre">
          {pythonCode}
        </pre>
      </div>

      {/* Instructions footer */}
      <div className="p-4 bg-slate-900/50 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold font-mono">i</div>
          <p className="font-sans">Ensure you have <code className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-blue-300 font-mono">pandas scikit-learn matplotlib</code> installed locally.</p>
        </div>
        <div className="flex items-center gap-2 text-slate-300 select-none">
          <Play size={13} className="text-blue-400" />
          <span className="font-mono">python3 car_price_prediction_ml.py</span>
        </div>
      </div>
    </div>
  );
}
