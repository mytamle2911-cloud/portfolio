// Correlations and dataset grouping supplied in the coursework redesign brief.
export const correlations = [
  ['Grab-only duration', 0.91], ['Grab + Bus duration', 0.89], ['Recommended journey duration', 0.84],
] as const;

// Saved offline cost evaluation. RMSE retains source precision.
export const models = [
  { name: 'Random Forest', mae: 495.68, mape: 6.74, rmse: 569.65, r2: 0.931 },
  { name: 'Ridge Regression', mae: 562.58, mape: 6.93, rmse: 860.35, r2: 0.843 },
  { name: 'Linear Regression', mae: 564.35, mape: 6.94, rmse: 866.33, r2: 0.841 },
  { name: 'Decision Tree', mae: 958.25, mape: 11.06, rmse: 1958.15, r2: 0.188 },
  { name: 'Dummy Regressor', mae: 784.17, mape: 8.54, rmse: 2173.43, r2: 0 },
];

export const selectedModel = models[0];
export const maeReduction = ((1 - selectedModel.mae / models[4].mae) * 100).toFixed(1);

export const decisionSteps = [
  'Normalize origin and destination input. If a known alias matches, retrieve stored coordinates. Otherwise, geocode with OpenStreetMap Nominatim.',
  'Attempt to load the Random Forest cost pipeline. If available, build the required features and attempt cost prediction for eligible alternatives.',
  'If the pipeline is unavailable or prediction fails, estimate cost with rules. Estimate travel time separately using distance and mode assumptions.',
  'Compare eligible alternatives by lowest estimated cost, then shortest estimated time when costs tie. Select and display the recommended option.',
];
