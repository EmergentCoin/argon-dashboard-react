// Data and maths for the AI workstation page.
// Every price and performance figure on the page comes from this file, so
// updating a quote or a benchmark here updates the whole page.

// Where the quote form sends its email. PLACEHOLDER: replace before launch.
export const CONTACT_EMAIL = "sales@example.com";

export const PRODUCT_NAME = "Fourward AI Tower";

// ---- Pricing (USD, before tax and shipping) --------------------------------
export const PRICING = {
  barebone: 20000, // chassis, motherboard, liquid cooling, power supplies
  // Per installed RTX PRO 6000 96GB. Passed through at our cost with no markup;
  // this is the indicative market price and should track what we pay.
  gpu: 15000,
  cpuPair: 6600, // two Xeon processors
  ramPerGb: 37.5, // DDR5 ECC
};

export const GPU_OPTIONS = [2, 4, 6, 8];
export const GPU_MEMORY_GB = 96;

export const RAM_OPTIONS = [
  { gb: 256, label: "256GB" },
  { gb: 512, label: "512GB" },
  { gb: 1024, label: "1TB" },
];

export const STORAGE_OPTIONS = [
  { id: "2x4", label: "2 x 3.84TB NVMe", price: 3300 },
  { id: "4x4", label: "4 x 3.84TB NVMe", price: 6600 },
];

export function builtPrice({ gpus, ramGb, storageId }) {
  const storage = STORAGE_OPTIONS.find((s) => s.id === storageId);
  return (
    PRICING.barebone +
    gpus * PRICING.gpu +
    PRICING.cpuPair +
    ramGb * PRICING.ramPerGb +
    storage.price
  );
}

// ---- Power -----------------------------------------------------------------
// Supplier rating: 6,000W with eight cards. Modelled as 600W per GPU plus
// 1,200W for processors, memory, pumps and fans.
const BASE_WATTS = 1200;
const WATTS_PER_GPU = 600;
const BREAKERS = [15, 20, 30, 40, 50];

export function peakWatts(gpus) {
  return BASE_WATTS + gpus * WATTS_PER_GPU;
}

export function amps(gpus, volts) {
  return peakWatts(gpus) / volts;
}

// Smallest standard breaker that keeps a continuous load under 80%.
export function circuit(gpus, volts) {
  const needed = amps(gpus, volts) / 0.8;
  return BREAKERS.find((b) => b >= needed);
}

export function btuPerHour(gpus) {
  return peakWatts(gpus) * 3.412;
}

// ---- Models ----------------------------------------------------------------
// memoryGb: GPU memory to serve the model with working headroom.
// activeB: billions of parameters used per generated token (for a dense model
// this is the whole model). Drives the throughput estimate below.
export const MODELS = [
  {
    id: "ds-fp8",
    name: "DeepSeek V4.1 Flash",
    variant: "full precision (FP8)",
    memoryGb: 614,
    activeB: 16,
    use: "Flagship reasoning, coding and document work",
  },
  {
    id: "ds-4bit",
    name: "DeepSeek V4.1 Flash",
    variant: "4-bit",
    memoryGb: 404,
    activeB: 16,
    use: "Same model, compressed to fit fewer cards",
  },
  {
    id: "llama4-scout",
    name: "Llama 4 Scout",
    variant: "8-bit",
    memoryGb: 130,
    activeB: 17,
    use: "General assistant with image understanding",
  },
  {
    id: "gpt-oss-120b",
    name: "gpt-oss-120b",
    variant: "native",
    memoryGb: 80,
    activeB: 5.1,
    use: "Fast general assistant and agents",
  },
  {
    id: "gemma4-31b",
    name: "Gemma 4 31B",
    variant: "8-bit",
    memoryGb: 45,
    activeB: 31,
    use: "Drafting, summarising, translation",
  },
  {
    id: "qwen36-27b",
    name: "Qwen3.6 27B",
    variant: "8-bit",
    memoryGb: 40,
    activeB: 27,
    use: "Coding help and everyday chat",
  },
];

// ---- Throughput estimate ---------------------------------------------------
// ESTIMATES, NOT BENCHMARKS. Replace with measured numbers from a built unit.
// Assumes many requests served at once (batched). One GPU is taken to produce
// about 8,000 / activeB tokens per second; a model split across several cards
// keeps 25% of that, because the cards talk over PCIe rather than NVLink. The
// 25% is set so large models land near published results for similar systems.
const TOKENS_PER_SEC_FACTOR = 8000;
const SPLIT_EFFICIENCY = 0.25;
export const WORKDAY_HOURS = 8;
export const HEAVY_USER_TOKENS_PER_DAY = 250000;

export function gpusNeeded(model) {
  return Math.ceil(model.memoryGb / GPU_MEMORY_GB);
}

export function tokensPerSecond(model, gpus) {
  const perCopy = gpusNeeded(model);
  const copies = Math.floor(gpus / perCopy);
  if (copies === 0) return 0;
  const perGpu = TOKENS_PER_SEC_FACTOR / model.activeB;
  const efficiency = perCopy === 1 ? 1 : SPLIT_EFFICIENCY;
  return copies * perCopy * perGpu * efficiency;
}

export function tokensPerWorkday(model, gpus) {
  return tokensPerSecond(model, gpus) * 3600 * WORKDAY_HOURS;
}

export function heavyUsers(model, gpus) {
  return Math.floor(tokensPerWorkday(model, gpus) / HEAVY_USER_TOKENS_PER_DAY);
}

// ---- Buy vs rent vs cloud (8-GPU build) ------------------------------------
export const MARKET = {
  rentalPerWeek: 8500, // comparable 8-GPU workstation rental, 4-week term
  cloudPerGpuHour: 1.64, // median marketplace rate for the same card
  electricityPerKwh: 0.15,
};

// ---- Formatting ------------------------------------------------------------
export function usd(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function compact(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (n >= 1e6) return Math.round(n / 1e6) + "M";
  if (n >= 1e3) return Math.round(n / 1e3) + "K";
  return String(Math.round(n));
}
