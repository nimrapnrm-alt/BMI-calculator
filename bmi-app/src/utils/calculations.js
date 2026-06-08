export function toMetric({ weight, height, heightIn, unit }) {
  if (unit === 'metric') {
    return { weightKg: parseFloat(weight), heightCm: parseFloat(height) };
  }
  const weightKg = parseFloat(weight) * 0.453592;
  const totalIn = parseFloat(height) * 12 + parseFloat(heightIn || 0);
  const heightCm = totalIn * 2.54;
  return { weightKg, heightCm };
}

export function calcBMI(weightKg, heightCm) {
  const hm = heightCm / 100;
  return weightKg / (hm * hm);
}

export function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#60a5fa' };
  if (bmi < 25)   return { label: 'Normal', color: '#34d399' };
  if (bmi < 30)   return { label: 'Overweight', color: '#fbbf24' };
  return             { label: 'Obese', color: '#f87171' };
}

export function calcBMR(weightKg, heightCm, age, gender) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
}

export function calcTDEE(bmr, activity) {
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    very: 1.725,
    extra: 1.9,
  };
  return bmr * (multipliers[activity] || 1.2);
}

export function idealWeightRange(heightCm) {
  const hm = heightCm / 100;
  return {
    min: 18.5 * hm * hm,
    max: 24.9 * hm * hm,
  };
}

export function bmiToGaugeAngle(bmi) {
  // Map BMI 10–40 to 0–180 degrees
  const clamped = Math.max(10, Math.min(40, bmi));
  return ((clamped - 10) / 30) * 180;
}
