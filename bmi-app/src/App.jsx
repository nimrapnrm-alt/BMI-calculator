import { useState, useMemo, useEffect } from 'react';
import BMIGauge from './components/BMIGauge';
import StatCard from './components/StatCard';
import InputField from './components/InputField';
import {
  toMetric,
  calcBMI,
  calcBMR,
  calcTDEE,
  idealWeightRange,
} from './utils/calculations';
import './App.css';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary',         desc: 'Little or no exercise' },
  { value: 'light',     label: 'Lightly Active',    desc: '1–3 days/week' },
  { value: 'moderate',  label: 'Moderately Active', desc: '3–5 days/week' },
  { value: 'very',      label: 'Very Active',       desc: '6–7 days/week' },
  { value: 'extra',     label: 'Extra Active',      desc: 'Physical job or 2×/day' },
];

const DEFAULTS = {
  unit: 'metric',
  weight: '',
  height: '',
  heightIn: '',
  age: '',
  gender: 'male',
  activity: 'moderate',
};

export default function App() {
  const [form, setForm]           = useState(DEFAULTS);
  const [submitted, setSubmitted] = useState(false);
  const [isDark, setIsDark]       = useState(true);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [isDark]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSubmitted(false);
  };

  const results = useMemo(() => {
    if (!submitted) return null;
    const { weightKg, heightCm } = toMetric(form);
    if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
    const age = parseInt(form.age, 10);
    if (!age || age <= 0) return null;

    const bmi  = calcBMI(weightKg, heightCm);
    const bmr  = calcBMR(weightKg, heightCm, age, form.gender);
    const tdee = calcTDEE(bmr, form.activity);
    const ideal = idealWeightRange(heightCm);

    const fmtWeight = (kg) =>
      form.unit === 'metric'
        ? `${kg.toFixed(1)} kg`
        : `${(kg * 2.20462).toFixed(1)} lbs`;

    return { bmi, bmr, tdee, ideal, fmtWeight };
  }, [form, submitted]);

  const isMetric = form.unit === 'metric';

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm(DEFAULTS);
    setSubmitted(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <button
          className="theme-toggle"
          onClick={() => setIsDark((d) => !d)}
          aria-label="Toggle theme"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
        <div className="header-icon">📊</div>
        <h1>BMI &amp; Body Stats</h1>
        <p className="app-subtitle">BMI · BMR · TDEE · Ideal Weight</p>
      </header>

      <main className="app-main">
        <section className="card form-card">
          {/* Unit toggle */}
          <div className="unit-toggle">
            {['metric', 'imperial'].map((u) => (
              <button
                key={u}
                type="button"
                className={`toggle-btn ${form.unit === u ? 'active' : ''}`}
                onClick={() => { setForm((f) => ({ ...f, unit: u })); setSubmitted(false); }}
              >
                {u.charAt(0).toUpperCase() + u.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <InputField
                label={isMetric ? 'Weight (kg)' : 'Weight (lbs)'}
                id="weight"
                type="number"
                min="1"
                step="0.1"
                placeholder={isMetric ? 'e.g. 70' : 'e.g. 154'}
                value={form.weight}
                onChange={set('weight')}
                required
              />
              {isMetric ? (
                <InputField
                  label="Height (cm)"
                  id="height"
                  type="number"
                  min="1"
                  step="0.1"
                  placeholder="e.g. 175"
                  value={form.height}
                  onChange={set('height')}
                  required
                />
              ) : (
                <div className="input-group">
                  <label>Height</label>
                  <div className="height-imperial">
                    <div className="input-wrap">
                      <input
                        type="number" min="1" step="1" placeholder="ft"
                        value={form.height} onChange={set('height')} required
                      />
                      <span className="input-unit">ft</span>
                    </div>
                    <div className="input-wrap">
                      <input
                        type="number" min="0" max="11" step="1" placeholder="in"
                        value={form.heightIn} onChange={set('heightIn')}
                      />
                      <span className="input-unit">in</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="form-row">
              <InputField
                label="Age"
                id="age"
                type="number"
                min="1"
                max="120"
                step="1"
                placeholder="e.g. 25"
                value={form.age}
                onChange={set('age')}
                required
              />
              <div className="input-group">
                <label>Gender</label>
                <div className="gender-toggle">
                  {['male', 'female'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`toggle-btn ${form.gender === g ? 'active' : ''}`}
                      onClick={() => setForm((f) => ({ ...f, gender: g }))}
                    >
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="input-group">
              <label>Activity Level</label>
              <div className="activity-grid">
                {ACTIVITY_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`activity-option ${form.activity === opt.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="activity"
                      value={opt.value}
                      checked={form.activity === opt.value}
                      onChange={set('activity')}
                    />
                    <span className="activity-label">{opt.label}</span>
                    <span className="activity-desc">{opt.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">Calculate</button>
              <button type="button" className="btn-ghost" onClick={handleReset}>Reset</button>
            </div>
          </form>
        </section>

        {results && (
          <section className="results-section fade-in">
            <div className="card gauge-card">
              <h2>Your BMI</h2>
              <BMIGauge bmi={results.bmi} />
            </div>

            <div className="stats-grid">
              <StatCard
                icon="⚖️"
                label="Ideal Weight Range"
                value={`${results.fmtWeight(results.ideal.min)} – ${results.fmtWeight(results.ideal.max)}`}
                sub="Based on BMI 18.5–24.9"
                accent="#34d399"
              />
              <StatCard
                icon="🔥"
                label="Basal Metabolic Rate"
                value={`${Math.round(results.bmr)} kcal`}
                sub="Calories at complete rest"
                accent="#f97316"
              />
              <StatCard
                icon="⚡"
                label="Daily Calorie Needs"
                value={`${Math.round(results.tdee)} kcal`}
                sub={`TDEE · ${ACTIVITY_OPTIONS.find((o) => o.value === form.activity)?.label}`}
                accent="#a78bfa"
              />
            </div>

            <div className="card tips-card">
              <h3>Calorie Goals</h3>
              <div className="calorie-goals">
                {[
                  { label: 'Weight Loss',  kcal: Math.round(results.tdee - 500), note: '−500 kcal/day' },
                  { label: 'Maintenance',  kcal: Math.round(results.tdee),       note: 'Current TDEE'   },
                  { label: 'Weight Gain',  kcal: Math.round(results.tdee + 500), note: '+500 kcal/day'  },
                ].map((g) => (
                  <div key={g.label} className="goal-item">
                    <span className="goal-label">{g.label}</span>
                    <span className="goal-kcal">{g.kcal} kcal</span>
                    <span className="goal-note">{g.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>Results are estimates. Consult a healthcare professional for medical advice.</p>
      </footer>
    </div>
  );
}
