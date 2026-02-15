const canvas = document.getElementById("plotCanvas");
const ctx = canvas.getContext("2d");
const equationSelect = document.getElementById("equationSelect");
const slidersWrap = document.getElementById("sliders");
const equationMeta = document.getElementById("equationMeta");
const equationGuide = document.getElementById("equationGuide");
const equationReadout = document.getElementById("equationReadout");
const VIEW_BOUNDS = {
  xMin: -10,
  xMax: 10,
  yMin: -10,
  yMax: 10,
};
const SYMBOL_MEANINGS = {
  a: "Primary scaling coefficient. Changes the curve's strength/steepness.",
  b: "Secondary coefficient or vertical offset depending on the formula.",
  c: "Constant term, usually a vertical shift.",
  d: "Damping/decay strength or extra coefficient.",
  m: "Slope of a line. Larger |m| makes the line steeper.",
  h: "Horizontal shift. Moves the graph left/right.",
  k: "Rate/frequency/shift depending on equation context.",
  A: "Amplitude/height scale. Controls wave or peak height.",
  n: "Power/exponent. Controls the polynomial degree.",
  phase: "Phase shift. Moves a wave left/right.",
  L: "Upper limit/carrying capacity in logistic curves.",
  x0: "Center/midpoint x-location.",
  mu: "Mean/center location of the bell curve.",
  sigma: "Spread/width of the bell curve.",
  r: "Radius of the circle.",
};

const EQUATIONS = [
  {
    id: "linear",
    name: "Linear Equation",
    formula: "y = m*x + b",
    about: "Straight line model.",
    color: "#0c7b93",
    params: [
      { key: "m", label: "Slope (m)", min: -5, max: 5, step: 0.1, value: 1.2 },
      { key: "b", label: "Intercept (b)", min: -10, max: 10, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.m * x + p.b,
    readout: (p) => `y = ${fmt(p.m)}x + ${fmt(p.b)}`,
  },
  {
    id: "quadratic",
    name: "Quadratic Equation",
    formula: "y = a*x^2 + b*x + c",
    about: "Parabola curve.",
    color: "#f18f01",
    params: [
      { key: "a", label: "a", min: -2, max: 2, step: 0.05, value: 0.8 },
      { key: "b", label: "b", min: -6, max: 6, step: 0.1, value: 0 },
      { key: "c", label: "c", min: -10, max: 10, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * x * x + p.b * x + p.c,
    readout: (p) => `y = ${fmt(p.a)}x^2 + ${fmt(p.b)}x + ${fmt(p.c)}`,
  },
  {
    id: "cubic",
    name: "Cubic Polynomial",
    formula: "y = a*x^3 + b*x^2 + c*x + d",
    about: "Third degree polynomial.",
    color: "#7a77ff",
    params: [
      { key: "a", label: "a", min: -1, max: 1, step: 0.02, value: 0.2 },
      { key: "b", label: "b", min: -2, max: 2, step: 0.05, value: 0 },
      { key: "c", label: "c", min: -5, max: 5, step: 0.1, value: 1 },
      { key: "d", label: "d", min: -10, max: 10, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * x * x * x + p.b * x * x + p.c * x + p.d,
    readout: (p) => `y = ${fmt(p.a)}x^3 + ${fmt(p.b)}x^2 + ${fmt(p.c)}x + ${fmt(p.d)}`,
  },
  {
    id: "quartic",
    name: "Quartic Polynomial",
    formula: "y = a*x^4 + b*x^2 + c",
    about: "Fourth degree symmetric polynomial.",
    color: "#5b89ff",
    params: [
      { key: "a", label: "a", min: -0.1, max: 0.1, step: 0.005, value: 0.02 },
      { key: "b", label: "b", min: -2, max: 2, step: 0.05, value: -0.4 },
      { key: "c", label: "c", min: -10, max: 10, step: 0.1, value: 1 },
    ],
    computeY: (x, p) => p.a * x ** 4 + p.b * x * x + p.c,
    readout: (p) => `y = ${fmt(p.a)}x^4 + ${fmt(p.b)}x^2 + ${fmt(p.c)}`,
  },
  {
    id: "absolute",
    name: "Absolute Value",
    formula: "y = a*|x - h| + k",
    about: "V-shaped function.",
    color: "#f95f62",
    params: [
      { key: "a", label: "a", min: -4, max: 4, step: 0.1, value: 1 },
      { key: "h", label: "h", min: -8, max: 8, step: 0.1, value: 0 },
      { key: "k", label: "k", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * Math.abs(x - p.h) + p.k,
    readout: (p) => `y = ${fmt(p.a)}|x - ${fmt(p.h)}| + ${fmt(p.k)}`,
  },
  {
    id: "reciprocal",
    name: "Reciprocal",
    formula: "y = a/(x - h) + k",
    about: "Hyperbola with vertical and horizontal asymptotes.",
    color: "#ff7b00",
    params: [
      { key: "a", label: "a", min: -10, max: 10, step: 0.1, value: 2 },
      { key: "h", label: "h", min: -8, max: 8, step: 0.1, value: 0 },
      { key: "k", label: "k", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a / (x - p.h) + p.k,
    readout: (p) => `y = ${fmt(p.a)}/(x - ${fmt(p.h)}) + ${fmt(p.k)}`,
  },
  {
    id: "exponential",
    name: "Exponential Growth/Decay",
    formula: "y = a*e^(k*x) + c",
    about: "Classic growth and decay curve.",
    color: "#ff4d6d",
    params: [
      { key: "a", label: "a", min: -5, max: 5, step: 0.1, value: 1 },
      { key: "k", label: "k", min: -1.2, max: 1.2, step: 0.02, value: 0.3 },
      { key: "c", label: "c", min: -10, max: 10, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * Math.exp(p.k * x) + p.c,
    readout: (p) => `y = ${fmt(p.a)}e^(${fmt(p.k)}x) + ${fmt(p.c)}`,
  },
  {
    id: "logarithmic",
    name: "Logarithmic",
    formula: "y = a*ln(x - h) + k",
    about: "Inverse-style curve, domain x > h.",
    color: "#2d6a4f",
    params: [
      { key: "a", label: "a", min: -4, max: 4, step: 0.1, value: 2 },
      { key: "h", label: "h", min: -9.5, max: 8, step: 0.1, value: -2 },
      { key: "k", label: "k", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => {
      const arg = x - p.h;
      if (arg <= 0) return NaN;
      return p.a * Math.log(arg) + p.k;
    },
    readout: (p) => `y = ${fmt(p.a)}ln(x - ${fmt(p.h)}) + ${fmt(p.k)}`,
  },
  {
    id: "power",
    name: "Power Function",
    formula: "y = a*x^n",
    about: "Flexible power curve.",
    color: "#4cc9f0",
    params: [
      { key: "a", label: "a", min: -2, max: 2, step: 0.05, value: 1 },
      { key: "n", label: "n", min: 1, max: 6, step: 1, value: 3 },
    ],
    computeY: (x, p) => p.a * x ** p.n,
    readout: (p) => `y = ${fmt(p.a)}x^${fmt(p.n)}`,
  },
  {
    id: "sqrt",
    name: "Square Root",
    formula: "y = a*sqrt(x - h) + k",
    about: "Root curve, domain x >= h.",
    color: "#577590",
    params: [
      { key: "a", label: "a", min: -5, max: 5, step: 0.1, value: 2 },
      { key: "h", label: "h", min: -9, max: 8, step: 0.1, value: -1 },
      { key: "k", label: "k", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => {
      const arg = x - p.h;
      if (arg < 0) return NaN;
      return p.a * Math.sqrt(arg) + p.k;
    },
    readout: (p) => `y = ${fmt(p.a)}sqrt(x - ${fmt(p.h)}) + ${fmt(p.k)}`,
  },
  {
    id: "sine",
    name: "Sine Wave",
    formula: "y = A*sin(k*x + phase)",
    about: "Periodic oscillation.",
    color: "#00a896",
    params: [
      { key: "A", label: "Amplitude (A)", min: 0.2, max: 8, step: 0.1, value: 3.5 },
      { key: "k", label: "Frequency (k)", min: 0.2, max: 4, step: 0.05, value: 1 },
      { key: "phase", label: "Phase", min: -3.14, max: 3.14, step: 0.05, value: 0 },
    ],
    computeY: (x, p) => p.A * Math.sin(p.k * x + p.phase),
    readout: (p) => `y = ${fmt(p.A)}sin(${fmt(p.k)}x + ${fmt(p.phase)})`,
  },
  {
    id: "cosine",
    name: "Cosine Wave",
    formula: "y = A*cos(k*x + phase)",
    about: "Periodic oscillation shifted from sine.",
    color: "#06d6a0",
    params: [
      { key: "A", label: "Amplitude (A)", min: 0.2, max: 8, step: 0.1, value: 3 },
      { key: "k", label: "Frequency (k)", min: 0.2, max: 4, step: 0.05, value: 1 },
      { key: "phase", label: "Phase", min: -3.14, max: 3.14, step: 0.05, value: 0 },
    ],
    computeY: (x, p) => p.A * Math.cos(p.k * x + p.phase),
    readout: (p) => `y = ${fmt(p.A)}cos(${fmt(p.k)}x + ${fmt(p.phase)})`,
  },
  {
    id: "tangent",
    name: "Tangent Wave",
    formula: "y = A*tan(k*x + phase) + c",
    about: "Periodic with vertical asymptotes.",
    color: "#b5179e",
    params: [
      { key: "A", label: "A", min: -4, max: 4, step: 0.1, value: 1 },
      { key: "k", label: "k", min: 0.2, max: 3, step: 0.05, value: 1 },
      { key: "phase", label: "phase", min: -3.14, max: 3.14, step: 0.05, value: 0 },
      { key: "c", label: "c", min: -5, max: 5, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.A * Math.tan(p.k * x + p.phase) + p.c,
    readout: (p) => `y = ${fmt(p.A)}tan(${fmt(p.k)}x + ${fmt(p.phase)}) + ${fmt(p.c)}`,
  },
  {
    id: "secant",
    name: "Secant",
    formula: "y = A*sec(k*x) + c",
    about: "Reciprocal of cosine.",
    color: "#9d4edd",
    params: [
      { key: "A", label: "A", min: -3, max: 3, step: 0.1, value: 1 },
      { key: "k", label: "k", min: 0.2, max: 3, step: 0.05, value: 1 },
      { key: "c", label: "c", min: -4, max: 4, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => {
      const cos = Math.cos(p.k * x);
      if (Math.abs(cos) < 1e-5) return NaN;
      return p.A * (1 / cos) + p.c;
    },
    readout: (p) => `y = ${fmt(p.A)}sec(${fmt(p.k)}x) + ${fmt(p.c)}`,
  },
  {
    id: "gaussian",
    name: "Gaussian (Normal Bell)",
    formula: "y = A*exp(-((x - mu)^2)/(2*sigma^2))",
    about: "Bell-shaped probability density style curve.",
    color: "#4361ee",
    params: [
      { key: "A", label: "A", min: 0.5, max: 10, step: 0.1, value: 6 },
      { key: "mu", label: "mu", min: -5, max: 5, step: 0.1, value: 0 },
      { key: "sigma", label: "sigma", min: 0.3, max: 4, step: 0.1, value: 1.5 },
    ],
    computeY: (x, p) => p.A * Math.exp(-((x - p.mu) ** 2) / (2 * p.sigma * p.sigma)),
    readout: (p) => `y = ${fmt(p.A)}exp(-((x - ${fmt(p.mu)})^2)/(2*${fmt(p.sigma)}^2))`,
  },
  {
    id: "logistic",
    name: "Logistic Curve",
    formula: "y = L/(1 + exp(-k*(x - x0)))",
    about: "S-curve used in population growth and ML.",
    color: "#3a86ff",
    params: [
      { key: "L", label: "L", min: 1, max: 12, step: 0.1, value: 8 },
      { key: "k", label: "k", min: 0.1, max: 2, step: 0.05, value: 0.8 },
      { key: "x0", label: "x0", min: -5, max: 5, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.L / (1 + Math.exp(-p.k * (x - p.x0))),
    readout: (p) => `y = ${fmt(p.L)}/(1 + exp(-${fmt(p.k)}(x - ${fmt(p.x0)})))`,
  },
  {
    id: "damped_sine",
    name: "Damped Sine",
    formula: "y = A*exp(-d*|x|)*sin(k*x)",
    about: "Oscillation that fades with distance.",
    color: "#219ebc",
    params: [
      { key: "A", label: "A", min: 0.5, max: 8, step: 0.1, value: 5 },
      { key: "d", label: "d", min: 0.05, max: 1, step: 0.01, value: 0.2 },
      { key: "k", label: "k", min: 0.2, max: 5, step: 0.05, value: 2 },
    ],
    computeY: (x, p) => p.A * Math.exp(-p.d * Math.abs(x)) * Math.sin(p.k * x),
    readout: (p) => `y = ${fmt(p.A)}exp(-${fmt(p.d)}|x|)sin(${fmt(p.k)}x)`,
  },
  {
    id: "projectile",
    name: "Projectile Path",
    formula: "y = -a*(x - h)^2 + k",
    about: "Parabolic flight trajectory.",
    color: "#ef476f",
    params: [
      { key: "a", label: "a", min: 0.05, max: 1, step: 0.01, value: 0.15 },
      { key: "h", label: "h", min: -5, max: 5, step: 0.1, value: 0 },
      { key: "k", label: "k", min: 0, max: 15, step: 0.1, value: 9 },
    ],
    computeY: (x, p) => -p.a * (x - p.h) ** 2 + p.k,
    readout: (p) => `y = -${fmt(p.a)}(x - ${fmt(p.h)})^2 + ${fmt(p.k)}`,
  },
  {
    id: "circle_upper",
    name: "Circle (Upper Half)",
    formula: "y = k + sqrt(r^2 - (x - h)^2)",
    about: "Upper semicircle.",
    color: "#118ab2",
    params: [
      { key: "r", label: "r", min: 1, max: 9, step: 0.1, value: 5 },
      { key: "h", label: "h", min: -5, max: 5, step: 0.1, value: 0 },
      { key: "k", label: "k", min: -5, max: 5, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => {
      const inside = p.r * p.r - (x - p.h) ** 2;
      if (inside < 0) return NaN;
      return p.k + Math.sqrt(inside);
    },
    readout: (p) => `y = ${fmt(p.k)} + sqrt(${fmt(p.r)}^2 - (x - ${fmt(p.h)})^2)`,
  },
  {
    id: "circle_lower",
    name: "Circle (Lower Half)",
    formula: "y = k - sqrt(r^2 - (x - h)^2)",
    about: "Lower semicircle.",
    color: "#073b4c",
    params: [
      { key: "r", label: "r", min: 1, max: 9, step: 0.1, value: 5 },
      { key: "h", label: "h", min: -5, max: 5, step: 0.1, value: 0 },
      { key: "k", label: "k", min: -5, max: 5, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => {
      const inside = p.r * p.r - (x - p.h) ** 2;
      if (inside < 0) return NaN;
      return p.k - Math.sqrt(inside);
    },
    readout: (p) => `y = ${fmt(p.k)} - sqrt(${fmt(p.r)}^2 - (x - ${fmt(p.h)})^2)`,
  },
  {
    id: "cosh",
    name: "Hyperbolic Cosine",
    formula: "y = a*cosh(k*x) + c",
    about: "Catenary-style curve.",
    color: "#ff9f1c",
    params: [
      { key: "a", label: "a", min: -2, max: 2, step: 0.05, value: 1 },
      { key: "k", label: "k", min: 0.1, max: 1, step: 0.02, value: 0.4 },
      { key: "c", label: "c", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * Math.cosh(p.k * x) + p.c,
    readout: (p) => `y = ${fmt(p.a)}cosh(${fmt(p.k)}x) + ${fmt(p.c)}`,
  },
  {
    id: "sinh",
    name: "Hyperbolic Sine",
    formula: "y = a*sinh(k*x) + c",
    about: "Odd hyperbolic growth curve.",
    color: "#8338ec",
    params: [
      { key: "a", label: "a", min: -2, max: 2, step: 0.05, value: 1 },
      { key: "k", label: "k", min: 0.1, max: 1, step: 0.02, value: 0.35 },
      { key: "c", label: "c", min: -8, max: 8, step: 0.1, value: 0 },
    ],
    computeY: (x, p) => p.a * Math.sinh(p.k * x) + p.c,
    readout: (p) => `y = ${fmt(p.a)}sinh(${fmt(p.k)}x) + ${fmt(p.c)}`,
  },
  {
    id: "rational_quadratic",
    name: "Rational Quadratic",
    formula: "y = (a*x^2 + b)/(x^2 + c)",
    about: "Rational function with asymptotic behavior.",
    color: "#2a9d8f",
    params: [
      { key: "a", label: "a", min: -4, max: 4, step: 0.1, value: 2 },
      { key: "b", label: "b", min: -10, max: 10, step: 0.1, value: 0 },
      { key: "c", label: "c", min: 0.2, max: 8, step: 0.1, value: 2 },
    ],
    computeY: (x, p) => (p.a * x * x + p.b) / (x * x + p.c),
    readout: (p) => `y = (${fmt(p.a)}x^2 + ${fmt(p.b)})/(x^2 + ${fmt(p.c)})`,
  },
];

let activeEq = EQUATIONS[0];
let activeParams = copyParams(activeEq.params);

init();

function init() {
  EQUATIONS.forEach((eq) => {
    const option = document.createElement("option");
    option.value = eq.id;
    option.textContent = `${eq.name} (${eq.formula})`;
    equationSelect.appendChild(option);
  });

  equationSelect.addEventListener("change", (e) => {
    const next = EQUATIONS.find((eq) => eq.id === e.target.value);
    if (!next) return;
    activeEq = next;
    activeParams = copyParams(next.params);
    renderUI();
    draw();
  });

  renderUI();
  draw();
  window.addEventListener("resize", draw);
}

function renderUI() {
  equationMeta.textContent = `${activeEq.about} Total formulas: ${EQUATIONS.length}.`;
  renderEquationGuide();
  equationReadout.textContent = `Current: ${activeEq.readout(activeParams)} | View: x[-10,10], y[-10,10]`;
  slidersWrap.innerHTML = "";

  activeEq.params.forEach((p) => {
    const group = document.createElement("div");
    group.className = "slider-group";

    const row = document.createElement("div");
    row.className = "slider-row";

    const label = document.createElement("strong");
    label.textContent = p.label;

    const valueChip = document.createElement("span");
    valueChip.className = "value-chip";
    valueChip.textContent = fmt(activeParams[p.key]);

    row.append(label, valueChip);

    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = p.min;
    slider.max = p.max;
    slider.step = p.step;
    slider.value = activeParams[p.key];

    slider.addEventListener("input", (e) => {
      activeParams[p.key] = Number(e.target.value);
      valueChip.textContent = fmt(activeParams[p.key]);
      equationReadout.textContent = `Current: ${activeEq.readout(activeParams)} | View: x[-10,10], y[-10,10]`;
      draw();
    });

    group.append(row, slider);
    slidersWrap.appendChild(group);
  });
}

function renderEquationGuide() {
  const listItems = activeEq.params
    .map((param) => `<li><strong>${param.key}</strong>: ${getParameterMeaning(param, activeEq)}</li>`)
    .join("");

  equationGuide.innerHTML = `
    <h3>Equation Guide</h3>
    <div class="formula-chip">${activeEq.formula}</div>
    <ul>
      <li><strong>x</strong>: input value on the horizontal axis.</li>
      <li><strong>y</strong>: output value on the vertical axis.</li>
      ${listItems}
    </ul>
  `;
}

function getParameterMeaning(param, equation) {
  const label = param.label.toLowerCase();
  if (label.includes("slope")) return "Slope of the line (rise over run).";
  if (label.includes("intercept")) return "y-intercept, where the graph crosses the y-axis.";
  if (label.includes("amplitude")) return "Maximum wave height from the center line.";
  if (label.includes("frequency")) return "How many wave cycles appear across x.";
  if (label.includes("phase")) return "Horizontal shift of the wave pattern.";
  if (label.includes("radius")) return "Distance from the circle center to the edge.";
  if (equation.id === "logistic" && param.key === "k") return "Growth steepness near the midpoint.";
  if (equation.id === "exponential" && param.key === "k") return "Growth/decay rate (positive grows, negative decays).";
  if (equation.id === "damped_sine" && param.key === "d") return "How quickly the oscillation fades away.";
  if (equation.id === "projectile" && param.key === "a") return "Curvature strength of the projectile arc.";
  if (equation.id === "power" && param.key === "n") return "Exponent controlling curve degree.";
  return SYMBOL_MEANINGS[param.key] || "Adjustable parameter in this equation.";
}

function draw() {
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.clientWidth;
  const cssHeight = cssWidth * (520 / 920);

  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = cssWidth;
  const h = cssHeight;
  ctx.clearRect(0, 0, w, h);

  const { xMin, xMax, yMin, yMax } = VIEW_BOUNDS;
  const sampled = sampleCurve(activeEq, activeParams, xMin, xMax, 900);

  drawGrid(w, h, xMin, xMax, yMin, yMax);
  drawAxes(w, h, xMin, xMax, yMin, yMax);
  drawTickLabels(w, h, xMin, xMax, yMin, yMax);
  drawCurve(w, h, xMin, xMax, yMin, yMax, sampled);
}

function sampleCurve(eq, params, xMin, xMax, steps) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    const y = eq.computeY(x, params);
    points.push({ x, y: Number.isFinite(y) ? y : NaN });
  }
  return points;
}

function drawGrid(w, h, xMin, xMax, yMin, yMax) {
  ctx.save();
  ctx.strokeStyle = "#edf3fd";
  ctx.lineWidth = 1;

  for (let x = Math.ceil(xMin); x <= xMax; x++) {
    const px = mapX(x, w, xMin, xMax);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }

  for (let y = Math.ceil(yMin); y <= yMax; y++) {
    const py = mapY(y, h, yMin, yMax);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
  }

  ctx.restore();
}

function drawAxes(w, h, xMin, xMax, yMin, yMax) {
  ctx.save();
  ctx.strokeStyle = "#9eb2d6";
  ctx.lineWidth = 1.5;

  const y0 = mapY(0, h, yMin, yMax);
  const x0 = mapX(0, w, xMin, xMax);

  if (y0 >= 0 && y0 <= h) {
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();
  }

  if (x0 >= 0 && x0 <= w) {
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.stroke();
  }

  ctx.fillStyle = "#6b7ea4";
  ctx.font = "12px Manrope";
  ctx.fillText("x", w - 14, Math.max(14, Math.min(h - 8, y0 - 6)));
  ctx.fillText("y", Math.max(8, Math.min(w - 10, x0 + 8)), 14);
  ctx.restore();
}

function drawTickLabels(w, h, xMin, xMax, yMin, yMax) {
  ctx.save();
  ctx.fillStyle = "#7f93b8";
  ctx.font = "11px Manrope";

  for (let x = -10; x <= 10; x += 2) {
    if (x === 0) continue;
    const px = mapX(x, w, xMin, xMax);
    const py = mapY(0, h, yMin, yMax);
    const labelY = py >= 8 && py <= h - 4 ? py + 14 : h - 6;
    ctx.fillText(`${x}`, px - 6, labelY);
  }

  for (let y = -10; y <= 10; y += 2) {
    if (y === 0) continue;
    const px = mapX(0, w, xMin, xMax);
    const py = mapY(y, h, yMin, yMax);
    const labelX = px >= 24 && px <= w - 8 ? px + 6 : 6;
    ctx.fillText(`${y}`, labelX, py - 2);
  }
  ctx.restore();
}

function drawCurve(w, h, xMin, xMax, yMin, yMax, sampled) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = activeEq.color;
  ctx.shadowColor = `${activeEq.color}66`;
  ctx.shadowBlur = 10;
  ctx.beginPath();

  let started = false;
  let prevY = null;

  sampled.forEach((point) => {
    const y = point.y;
    if (!Number.isFinite(y) || Math.abs(y) > 1000) {
      started = false;
      prevY = null;
      return;
    }

    const px = mapX(point.x, w, xMin, xMax);
    const py = mapY(y, h, yMin, yMax);

    if (!started) {
      ctx.moveTo(px, py);
      started = true;
      prevY = y;
      return;
    }

    if (prevY !== null && Math.abs(y - prevY) > (yMax - yMin) * 0.8) {
      ctx.moveTo(px, py);
      prevY = y;
      return;
    }

    ctx.lineTo(px, py);
    prevY = y;
  });

  ctx.stroke();
  ctx.restore();
}

function mapX(x, width, min, max) {
  return ((x - min) / (max - min)) * width;
}

function mapY(y, height, min, max) {
  return height - ((y - min) / (max - min)) * height;
}

function fmt(value) {
  return Number(value).toFixed(2).replace(/\.00$/, "");
}

function copyParams(params) {
  const obj = {};
  params.forEach((p) => {
    obj[p.key] = p.value;
  });
  return obj;
}
