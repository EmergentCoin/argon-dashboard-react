import React, { useState } from "react";
import { Container, Row, Col, Button, Input, FormGroup, Label } from "reactstrap";

import "assets/css/ai-workstation.css";
import heroPhoto from "assets/img/workstation/eight-card-liquid-cooling.jpg";
import platesPhoto from "assets/img/workstation/cold-plate-range.jpg";
import h200Photo from "assets/img/workstation/h200-cold-plate.jpg";
import fittingsPhoto from "assets/img/workstation/quick-disconnect-fittings.jpg";
import {
  CONTACT_EMAIL,
  PRODUCT_NAME,
  PRICING,
  GPU_OPTIONS,
  GPU_MEMORY_GB,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  MODELS,
  MARKET,
  WORKDAY_HOURS,
  HEAVY_USER_TOKENS_PER_DAY,
  builtPrice,
  peakWatts,
  amps,
  circuit,
  btuPerHour,
  tokensPerWorkday,
  heavyUsers,
  usd,
  compact,
} from "variables/workstation.js";

const USES = [
  ["An assistant for every employee", "Serve one large model to the whole company, with staff using it at the same time from their own computers."],
  ["Several models side by side", "Run a chat model, a coding model, document search and speech at once, each on its own cards, with none slowing the others."],
  ["A private slice per team", "Give finance, legal and engineering their own cards. Each card can also be split into four isolated slices, up to 32 in an eight-card tower."],
  ["AI and graphics together", "RTX cards also render, simulate and host virtual workstations. Designers and engineers can share the same tower that runs your AI."],
  ["Train on your own documents", "Fine-tune models on company files overnight, then serve them during the day. Nothing leaves the building at any step."],
  ["Keeps working if a card fails", "One faulty card takes one-eighth of the capacity offline, not the whole system. Cards can be replaced or upgraded one at a time."],
];

// Published third-party results on machines using the same cards.
const MEASURED = [
  ["Qwen3.5 397B", "4-bit", "4", "32", "606 to 923", "~17M to 27M"],
  ["Kimi K2.5", "4-bit, about 1 trillion parameters", "8", "100, with long documents", "900", "~26M"],
  ["MiniMax M2.5", "230B, 4-bit", "2", "64", "930", "~27M"],
];

// [label, tower, single-chip station, which side it favours]
const COMPARE = [
  ["Design", "8 separate RTX PRO 6000 cards", "1 Blackwell Ultra chip", ""],
  ["GPU memory", "768GB", "252GB, plus 496GB of slower shared memory", "ours"],
  ["Separate jobs at once", "8 cards, or up to 32 isolated slices", "1 chip, shared", "ours"],
  ["Graphics and rendering", "Yes, on every card", "AI only without an add-in card", "ours"],
  ["Software", "Standard PC (x86), Windows or Linux", "Arm, NVIDIA's own system", "ours"],
  ["If a card fails", "The other seven keep working", "The system is down", "ours"],
  ["Start small", "From 2 cards, add more later", "Fixed", "ours"],
  ["Speed for one person, large model", "about 65 to 150 tokens/sec", "about 260 to 380 tokens/sec", "theirs"],
  ["Many people, large model", "about 900 tokens/sec", "about 820 tokens/sec", ""],
  ["Power", "6,000W, 240V circuit", "1,600W, 20A outlet", "theirs"],
];

const ENTRY_BUILD = { gpus: 2, ramGb: 256, storageId: "2x4" };
const TOP_BUILD = { gpus: 8, ramGb: 1024, storageId: "2x4" };

// Competitor comparison: [label, ours, Comino Grando, tinybox pro v2, MSI WS300]
const RIVALS = [
  [`Format`, `Tower on casters, sits in the office`, `4U chassis for a rack or table`, `5U rack unit, 31 inches deep`, `Desk-side tower`],
  [`Graphics cards`, `2 to 8 RTX PRO 6000, or RTX 5090 in the barebone`, `8 RTX PRO 6000`, `8 RTX 5090 or RTX PRO 6000`, `1 Blackwell Ultra chip`],
  [`GPU memory`, `192GB to 768GB`, `768GB`, `Up to 768GB`, `252GB`],
  [`Cooling`, `Sealed liquid cooling`, `Liquid cooling`, `Not published`, `Liquid cooling`],
  [`Noise at full load`, `65 dB rated`, `39 to 70 dB on the datasheet`, `Not published`, `Not published`],
  [`Power`, `About 6,000W peak draw, 208 to 240V`, `8,000W supply capacity`, `8,000W supply capacity, 208 to 240V`, `1,600W supply, 20A outlet`],
  [`Start with fewer cards`, `Yes, from 2 and add later`, `Built to order`, `Sold with 8`, `Fixed`],
  [`Buy as a barebone`, `Yes, ${usd(PRICING.barebone)}`, `Not listed`, `No`, `No`],
  [`Price`, `${usd(builtPrice(ENTRY_BUILD))} to ${usd(builtPrice(TOP_BUILD))}, published`, `Quote only`, `About $100,000 and up`, `About $85,000 to $130,000`],
];

const HIGHLIGHTS = [
  [`Also sold as a barebone`, `Buy the liquid-cooled tower for ${usd(PRICING.barebone)} and fit your own cards, processors and memory.`],
  [`Start with two cards`, `Begin at ${usd(builtPrice(ENTRY_BUILD))} and grow to eight. The others are sold fully loaded or fixed.`],
  [`Made for an office floor`, `A tower on casters with sealed liquid cooling. No rack, rails or server room.`],
  [`Prices you can see`, `Every build is priced on this page. Most competitors ask you to request a quote.`],
];

const Options = ({ label, items, value, onPick }) => (
  <>
    <div className="aiw-option-label">{label}</div>
    <div className="aiw-options" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          type="button"
          key={item.value}
          className={"aiw-option" + (item.value === value ? " is-on" : "")}
          aria-pressed={item.value === value}
          onClick={() => onPick(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  </>
);

const AIWorkstation = () => {
  const [mode, setMode] = useState("barebone");
  const [gpus, setGpus] = useState(8);
  const [ramGb, setRamGb] = useState(1024);
  const [storageId, setStorageId] = useState("2x4");
  const [form, setForm] = useState({ name: "", company: "", email: "", notes: "" });

  React.useEffect(() => {
    const previous = document.title;
    document.title = PRODUCT_NAME + " | Fourward Systems";
    return () => {
      document.title = previous;
    };
  }, []);

  const isBuilt = mode === "built";
  const price = isBuilt ? builtPrice({ gpus, ramGb, storageId }) : PRICING.barebone;
  const ramLabel = RAM_OPTIONS.find((r) => r.gb === ramGb).label;
  const storageLabel = STORAGE_OPTIONS.find((s) => s.id === storageId).label;
  const buildSummary = isBuilt
    ? `Complete unit: ${gpus} x RTX PRO 6000, 2 x Xeon, ${ramLabel} RAM, ${storageLabel} (estimate ${usd(price)})`
    : `Barebone, planning for ${gpus} GPUs (${usd(price)})`;

  const topPrice = builtPrice(TOP_BUILD);
  const cloudPerYear = MARKET.cloudPerGpuHour * 8 * 24 * 365;
  const powerPerYear = (peakWatts(8) / 1000) * 24 * 365 * MARKET.electricityPerKwh;

  const onField = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submitQuote = (e) => {
    e.preventDefault();
    const body = [
      `Name: ${form.name}`,
      `Company: ${form.company}`,
      `Email: ${form.email}`,
      `Build: ${buildSummary}`,
      "",
      form.notes,
    ].join("\n");
    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=` +
      encodeURIComponent(`${PRODUCT_NAME} quote request`) +
      "&body=" +
      encodeURIComponent(body);
  };

  return (
    <div className="aiw">
      <nav className="aiw-nav py-3">
        <Container className="d-flex align-items-center justify-content-between">
          <a className="aiw-brand" href="#top">
            Fourward <span>Systems</span>
          </a>
          <div className="d-flex align-items-center">
            <a className="aiw-link" href="#configure">Configure</a>
            <a className="aiw-link" href="#models">Models</a>
            <a className="aiw-link" href="#compare">Compare</a>
            <a className="aiw-link" href="#cooling">Cooling</a>
            <a className="aiw-link" href="#requirements">Requirements</a>
            <a className="aiw-link" href="#faq">FAQ</a>
            <Button color="success" size="sm" className="ml-4" href="#quote">
              Request a quote
            </Button>
          </div>
        </Container>
      </nav>

      <section className="aiw-hero" id="top">
        <Container>
          <Row className="align-items-center">
            <Col lg="6">
              <div className="aiw-eyebrow mb-3">{PRODUCT_NAME}</div>
              <h1>Private AI that never leaves your building.</h1>
              <p className="aiw-lead mt-4">
                One liquid-cooled tower with up to eight NVIDIA RTX PRO 6000 cards and 768GB of GPU memory. A shared AI and graphics server for the whole office, on your own premises, with no cloud and no per-seat fees.
              </p>
              <div className="mt-4">
                <Button color="success" size="lg" href="#configure">
                  Configure yours
                </Button>
                <Button color="secondary" outline size="lg" href="#quote" className="text-white">
                  Request a quote
                </Button>
              </div>
            </Col>
            <Col lg="6" className="mt-5 mt-lg-0">
              <figure className="aiw-photo">
                <img
                  src={heroPhoto}
                  alt="Eight graphics cards fitted with liquid cold plates, each connected to coolant lines by quick-disconnect fittings"
                />
                <figcaption>
                  Eight cards on liquid cold plates with quick-disconnect
                  coolant lines. Rack version of the cooling system shown.
                </figcaption>
              </figure>
            </Col>
          </Row>
          <Row className="aiw-stats">
            {[
              ["768GB", "GPU memory with eight cards"],
              ["2 to 8", "graphics cards: RTX PRO 6000, RTX 5090 and more"],
              ["65°C", "under full load, liquid cooled"],
              [usd(PRICING.barebone), "barebone, before tax and shipping"],
            ].map(([value, label]) => (
              <Col xs="6" md="3" key={label} className="mb-3">
                <div className="aiw-stat-value">{value}</div>
                <div className="aiw-stat-label">{label}</div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section>
        <Container>
          <div className="aiw-eyebrow mb-2">Why own it</div>
          <h2>Built for companies of 10 to 100 people</h2>
          <p className="aiw-lead">
            Most firms this size have two reasons to bring AI in-house. This
            tower is designed for both.
          </p>
          <Row className="mt-4">
            <Col md="6" className="mb-4">
              <div className="aiw-card">
                <h3>Keep client data closed</h3>
                <p>
                  Contracts, patient files, financials and designs stay on a
                  machine you own. Nothing is sent to an outside AI service,
                  and it keeps working with the internet unplugged.
                </p>
                <ul className="aiw-ticks">
                  <li>Law, accounting, medical, engineering and defense suppliers</li>
                  <li>Open models you can inspect and keep</li>
                  <li>No vendor reading or training on your prompts</li>
                </ul>
              </div>
            </Col>
            <Col md="6" className="mb-4">
              <div className="aiw-card">
                <h3>Own it instead of renting it</h3>
                <p>
                  Renting GPUs or paying per token adds up fast once AI is part
                  of daily work. A one-time purchase turns that into a fixed
                  asset with no usage meter.
                </p>
                <ul className="aiw-ticks">
                  <li>Costs about what {Math.round(topPrice / MARKET.rentalPerWeek)} weeks of a comparable rental does</li>
                  <li>Unlimited use for every employee</li>
                  <li>Add cards later as your needs grow</li>
                </ul>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="aiw-band">
        <Container>
          <div className="aiw-eyebrow mb-2">What it does</div>
          <h2>One machine, shared by the whole office</h2>
          <p className="aiw-lead">
            Eight separate graphics cards mean eight things can happen at once.
            That is the difference between this tower and a single-chip AI box.
          </p>
          <Row className="mt-4">
            {USES.map(([title, text]) => (
              <Col md="6" lg="4" className="mb-4" key={title}>
                <div className="aiw-card">
                  <h3>{title}</h3>
                  <p className="mb-0">{text}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section>
        <Container>
          <div className="aiw-eyebrow mb-2">Three ways to get one</div>
          <h2>Buy the barebone, have us host it, or ask about a complete unit</h2>
          <p className="aiw-lead">
            Fourward Systems builds the tower and sells it mainly as a
            barebone. We can also host it for you, or supply a complete unit
            on request.
          </p>
          <Row className="mt-4">
            <Col lg="4" className="mb-4">
              <div className="aiw-card aiw-card-dark">
                <h3>Barebone</h3>
                <div className="aiw-price">{usd(PRICING.barebone)}</div>
                <div className="aiw-muted">before tax and shipping</div>
                <ul className="aiw-ticks">
                  <li>Tower chassis on casters</li>
                  <li>Dual-Xeon motherboard and power supplies</li>
                  <li>Liquid cooling for up to eight graphics cards</li>
                  <li>Fits RTX PRO 6000, RTX 5090 and more</li>
                </ul>
                <p className="aiw-muted mt-3 mb-0">
                  Processors, memory, drives and graphics cards not included.
                </p>
              </div>
            </Col>
            <Col lg="4" className="mb-4">
              <div className="aiw-card">
                <h3>Hosted</h3>
                <div className="aiw-price">By arrangement</div>
                <div className="aiw-muted">we run your tower for you</div>
                <ul className="aiw-ticks">
                  <li>Kept in a US facility and used remotely</li>
                  <li>Power, cooling and monitoring handled by us</li>
                  <li>Dedicated to you, not shared</li>
                  <li>No electrical work at your office</li>
                </ul>
              </div>
            </Col>
            <Col lg="4" className="mb-4">
              <div className="aiw-card">
                <h3>Complete unit</h3>
                <div className="aiw-price">On request</div>
                <div className="aiw-muted">
                  typical builds run {usd(builtPrice(ENTRY_BUILD))} to {usd(topPrice)}
                </div>
                <ul className="aiw-ticks">
                  <li>2, 4, 6 or 8 graphics cards fitted</li>
                  <li>Processors, memory and storage included</li>
                  <li>Assembled and tested under load</li>
                  <li>Graphics cards passed through at cost, no markup</li>
                </ul>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="aiw-band" id="configure">
        <Container>
          <div className="aiw-eyebrow mb-2">Configure</div>
          <h2>Pick a build and see what it runs</h2>
          <Row className="mt-4">
            <Col lg="7" className="mb-4">
              <div className="aiw-card">
                <Options
                  label="How to buy"
                  value={mode}
                  onPick={setMode}
                  items={[
                    { value: "barebone", label: "Barebone" },
                    { value: "built", label: "Complete unit" },
                  ]}
                />
                <Options
                  label={isBuilt ? "Graphics cards (RTX PRO 6000 96GB)" : "Graphics cards you plan to fit"}
                  value={gpus}
                  onPick={setGpus}
                  items={GPU_OPTIONS.map((n) => ({ value: n, label: `${n} cards` }))}
                />
                {isBuilt && (
                  <>
                    <Options
                      label="Memory"
                      value={ramGb}
                      onPick={setRamGb}
                      items={RAM_OPTIONS.map((r) => ({ value: r.gb, label: r.label }))}
                    />
                    <Options
                      label="Storage"
                      value={storageId}
                      onPick={setStorageId}
                      items={STORAGE_OPTIONS.map((s) => ({ value: s.id, label: s.label }))}
                    />
                  </>
                )}
                <h3 className="mt-2 mb-3" style={{ fontSize: "1.05rem" }}>
                  What {gpus} cards can run
                </h3>
                {MODELS.map((model) => {
                  const tokens = tokensPerWorkday(model, gpus);
                  return (
                    <div className={"aiw-runs" + (tokens ? "" : " is-off")} key={model.id}>
                      <div>
                        <strong>{model.name}</strong> <span className="aiw-muted">{model.variant}</span>
                        <div className="aiw-muted">{model.use}</div>
                      </div>
                      <div>
                        {tokens ? (
                          <>
                            <div className="aiw-tokens">~{compact(tokens)} tokens / workday</div>
                            <div className="aiw-muted text-right">
                              ~{heavyUsers(model, gpus).toLocaleString("en-US")} heavy users
                            </div>
                          </>
                        ) : (
                          <div className="aiw-muted text-right">
                            Needs {model.memoryGb}GB
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <p className="aiw-muted mt-3 mb-0">
                  Token figures are estimates for an {WORKDAY_HOURS}-hour day
                  with many people using the system at once, not measured
                  results. A heavy user is counted as{" "}
                  {compact(HEAVY_USER_TOKENS_PER_DAY)} tokens a day.
                </p>
              </div>
            </Col>
            <Col lg="5" className="mb-4">
              <div className="aiw-card aiw-card-dark aiw-summary">
                <div className="aiw-muted">{isBuilt ? "Estimate, confirmed on request" : "Price"}</div>
                <div className="aiw-price mb-1">{usd(price)}</div>
                <div className="aiw-muted mb-3">before tax and shipping</div>
                <dl>
                  <div>
                    <dt>GPU memory</dt>
                    <dd>{gpus * GPU_MEMORY_GB}GB</dd>
                  </div>
                  <div>
                    <dt>Peak power</dt>
                    <dd>{peakWatts(gpus).toLocaleString("en-US")}W</dd>
                  </div>
                  <div>
                    <dt>Current at 240V</dt>
                    <dd>
                      {amps(gpus, 240).toFixed(1)}A, {circuit(gpus, 240)}A circuit
                    </dd>
                  </div>
                  <div>
                    <dt>Current at 208V</dt>
                    <dd>
                      {amps(gpus, 208).toFixed(1)}A, {circuit(gpus, 208)}A circuit
                    </dd>
                  </div>
                  <div>
                    <dt>Heat output</dt>
                    <dd>{(Math.round(btuPerHour(gpus) / 100) * 100).toLocaleString("en-US")} BTU/hr</dd>
                  </div>
                </dl>
                <Button color="success" block className="mt-4" href="#quote">
                  Request a quote for this build
                </Button>
                {isBuilt && (
                  <p className="aiw-muted mt-3 mb-0">
                    Graphics cards are passed through at our cost with no
                    markup. This estimate uses about {usd(PRICING.gpu)} per
                    card and moves with the market.
                  </p>
                )}
                {!isBuilt && (
                  <p className="aiw-muted mt-3 mb-0">
                    Power and model figures assume you fit {gpus} RTX PRO 6000
                    cards yourself.
                  </p>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section id="models">
        <Container>
          <div className="aiw-eyebrow mb-2">Models and workload</div>
          <h2>Estimated tokens per workday, by build</h2>
          <p className="aiw-lead">
            A million tokens is roughly 1,500 pages of text. Smaller models
            run as several copies at once, so more cards serve more people.
          </p>
          <div className="aiw-table-wrap mt-4 bg-white">
            <table className="aiw-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th className="aiw-num">Memory needed</th>
                  {GPU_OPTIONS.map((n) => (
                    <th className="aiw-num" key={n}>
                      {n} cards ({n * GPU_MEMORY_GB}GB)
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODELS.map((model) => (
                  <tr key={model.id}>
                    <td>
                      <strong>{model.name}</strong>
                      <div className="aiw-muted">{model.variant}</div>
                    </td>
                    <td className="aiw-num">{model.memoryGb}GB</td>
                    {GPU_OPTIONS.map((n) => {
                      const tokens = tokensPerWorkday(model, n);
                      return tokens ? (
                        <td className="aiw-num" key={n}>
                          <strong>~{compact(tokens)}</strong>
                        </td>
                      ) : (
                        <td className="aiw-num aiw-no" key={n}>
                          Does not fit
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="aiw-muted mt-3">
            Estimates for an {WORKDAY_HOURS}-hour day at full use, with many
            requests served at once. Real results depend on the software used,
            prompt length and how many people are active. Measured figures will
            replace these.
          </p>
                  <h3 className="mt-5">Measured on comparable RTX PRO 6000 systems</h3>
          <p className="aiw-lead">
            Results published by independent owners of machines using the same
            cards. They are not tests of this tower.
          </p>
          <div className="aiw-table-wrap mt-4 bg-white">
            <table className="aiw-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th className="aiw-num">Cards used</th>
                  <th className="aiw-num">People at once</th>
                  <th className="aiw-num">Tokens per second</th>
                  <th className="aiw-num">Per 8-hour day</th>
                </tr>
              </thead>
              <tbody>
                {MEASURED.map((row) => (
                  <tr key={row[0]}>
                    <td>
                      <strong>{row[0]}</strong>
                      <div className="aiw-muted">{row[1]}</div>
                    </td>
                    <td className="aiw-num">{row[2]}</td>
                    <td className="aiw-num">{row[3]}</td>
                    <td className="aiw-num">{row[4]}</td>
                    <td className="aiw-num">
                      <strong>{row[5]}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="aiw-muted mt-3">
            Source:{" "}
            <a href="https://github.com/local-inference-lab/rtx6kpro/blob/master/benchmarks/results.md">
              community RTX PRO 6000 benchmark log
            </a>
            . One person using a large model alone sees about 65 to 150 tokens
            per second.
          </p>
        </Container>
      </section>

      <section className="aiw-band" id="compare">
        <Container>
          <div className="aiw-eyebrow mb-2">How it compares</div>
          <h2>The tower against the alternatives</h2>
          <p className="aiw-lead">
            Four ways to put serious AI hardware in an office. Here is where
            ours is different.
          </p>
          <Row className="mt-4">
            {HIGHLIGHTS.map(([title, text]) => (
              <Col md="6" className="mb-4" key={title}>
                <div className="aiw-card">
                  <h3>{title}</h3>
                  <p className="mb-0">{text}</p>
                </div>
              </Col>
            ))}
          </Row>
          <div className="aiw-table-wrap bg-white">
            <table className="aiw-table aiw-compare aiw-rivals">
              <thead>
                <tr>
                  <th></th>
                  <th className="aiw-us">{PRODUCT_NAME}</th>
                  <th>Comino Grando</th>
                  <th>tinybox pro v2</th>
                  <th>MSI XpertStation WS300</th>
                </tr>
              </thead>
              <tbody>
                {RIVALS.map(([label, ours, ...others]) => (
                  <tr key={label}>
                    <td>
                      <strong>{label}</strong>
                    </td>
                    <td className="aiw-us">{ours}</td>
                    {others.map((cell, i) => (
                      <td key={i}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="aiw-muted mt-3">
            Competitor details are from their published specifications, store listings and independent reviews in November 2026, and may have changed. Fourward noise and power figures are supplier ratings.
          </p>
          <h3 className="mt-5">Eight cards, or one very large chip?</h3>
          <p className="aiw-lead">
            Single-chip AI stations built on NVIDIA's DGX Station design, such
            as the MSI XpertStation WS300, are good machines built for a
            different job.
          </p>
          <div className="aiw-table-wrap mt-4 bg-white">
            <table className="aiw-table aiw-compare">
              <thead>
                <tr>
                  <th></th>
                  <th>{PRODUCT_NAME} (8 cards)</th>
                  <th>Single-chip AI station</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, ours, theirs, winner]) => (
                  <tr key={label}>
                    <td>
                      <strong>{label}</strong>
                    </td>
                    <td className={winner === "ours" ? "aiw-win" : ""}>{ours}</td>
                    <td className={winner === "theirs" ? "aiw-win" : ""}>{theirs}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Price</strong>
                  </td>
                  <td>
                    {usd(builtPrice(ENTRY_BUILD))} to {usd(topPrice)}
                  </td>
                  <td className="aiw-win">about $85,000 to $130,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="aiw-muted mt-3">
            Speeds are published third-party measurements on comparable
            hardware with different models and settings, so treat them as a
            guide. Single-chip station figures are for the NVIDIA DGX Station
            GB300 design; prices are reseller listings.
          </p>
          <Row className="mt-4">
            <Col md="6" className="mb-4">
              <div className="aiw-card">
                <h3>Choose the tower when</h3>
                <ul className="aiw-ticks">
                  <li>Several teams or several models need to run at once</li>
                  <li>You want AI and design or engineering graphics on one machine</li>
                  <li>You need standard Windows or Linux software</li>
                  <li>You want to start with two cards and grow</li>
                </ul>
              </div>
            </Col>
            <Col md="6" className="mb-4">
              <div className="aiw-card">
                <h3>Choose a single-chip station when</h3>
                <ul className="aiw-ticks">
                  <li>One team runs one model at a time</li>
                  <li>The fastest reply for a single person matters most</li>
                  <li>You only have a standard power outlet</li>
                  <li>Lowest price for language models alone is the goal</li>
                </ul>
              </div>
            </Col>
          </Row>
</Container>
      </section>

      <section>
        <Container>
          <div className="aiw-eyebrow mb-2">Buy, rent or cloud</div>
          <h2>Eight cards, three ways to pay</h2>
          <Row className="mt-4">
            <Col md="4" className="mb-4">
              <div className="aiw-card aiw-card-dark">
                <h3>Own the tower</h3>
                <div className="aiw-price">{usd(topPrice)}</div>
                <div className="aiw-muted">once, fully built with 1TB memory</div>
                <p className="mt-3 mb-0">
                  Plus about {usd(powerPerYear)} a year in electricity if it
                  ran flat out around the clock. Your data stays on site.
                </p>
              </div>
            </Col>
            <Col md="4" className="mb-4">
              <div className="aiw-card">
                <h3>Rent a workstation</h3>
                <div className="aiw-price">{usd(MARKET.rentalPerWeek)}</div>
                <div className="aiw-muted">per week for a comparable 8-card unit</div>
                <p className="mt-3 mb-0">
                  That is {usd(MARKET.rentalPerWeek * 52)} over a year, and the
                  machine goes back at the end.
                </p>
              </div>
            </Col>
            <Col md="4" className="mb-4">
              <div className="aiw-card">
                <h3>Rent in the cloud</h3>
                <div className="aiw-price">{usd(cloudPerYear)}</div>
                <div className="aiw-muted">
                  per year for 8 cards at ${MARKET.cloudPerGpuHour} per card-hour
                </div>
                <p className="mt-3 mb-0">
                  Cheaper for occasional use, but your data leaves the
                  building and the bill never stops.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="aiw-band" id="cooling">
        <Container>
          <div className="aiw-eyebrow mb-2">Liquid cooling</div>
          <h2>Cooling hardware by Krok, sold and supported by us</h2>
          <p className="aiw-lead">
            Fourward Systems is an official reseller of Krok liquid-cooling
            hardware. The same cold plates, fittings and chassis that cool the
            tower are available on their own for your existing servers.
          </p>
          <Row className="mt-4">
            <Col md="12" lg="5" className="mb-4">
              <figure className="aiw-photo">
                <img src={platesPhoto} alt="A table of machined liquid cold plates for graphics cards and server processors" />
                <figcaption>Cold plates for RTX PRO 6000, RTX 5090 and server processors.</figcaption>
              </figure>
            </Col>
            <Col md="6" lg="4" className="mb-4">
              <figure className="aiw-photo">
                <img src={h200Photo} alt="A Krok cold plate for the NVIDIA H200 beside NVIDIA cards" />
                <figcaption>Cold plate for the NVIDIA H200.</figcaption>
              </figure>
            </Col>
            <Col md="6" lg="3" className="mb-4">
              <figure className="aiw-photo">
                <img src={fittingsPhoto} alt="Stainless quick-disconnect coolant fittings in several sizes" />
                <figcaption>Quick-disconnect coolant fittings.</figcaption>
              </figure>
            </Col>
          </Row>
          <Row>
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Graphics cards</h3>
              <p className="mb-0">RTX PRO 6000 Blackwell (Server and Max-Q), RTX 5090, H200 and A100.</p>
            </Col>
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Processors</h3>
              <p className="mb-0">Intel Xeon on LGA3647, LGA4677 and LGA7529, and AMD EPYC on SP5.</p>
            </Col>
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Plumbing and chassis</h3>
              <p className="mb-0">
                Quick-disconnect fittings, manifolds and complete barebone
                systems. We do not sell graphics cards, processors or memory
                separately.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <section id="requirements">
        <Container>
          <div className="aiw-eyebrow mb-2">Site requirements</div>
          <h2>It lives in the office, not a server room</h2>
          <p className="aiw-lead">
            The tower is 676 mm deep, 620 mm tall and 300 mm wide, and rolls on
            casters. It needs a dedicated 208V or 240V circuit, like a large
            copier or an EV charger. It does not run from a standard wall
            outlet.
          </p>
          <div className="aiw-table-wrap mt-4 bg-white">
            <table className="aiw-table">
              <thead>
                <tr>
                  <th>Build</th>
                  <th className="aiw-num">Peak power</th>
                  <th className="aiw-num">At 240V</th>
                  <th className="aiw-num">At 208V</th>
                  <th className="aiw-num">Circuit (240V / 208V)</th>
                  <th className="aiw-num">Heat</th>
                </tr>
              </thead>
              <tbody>
                {GPU_OPTIONS.map((n) => (
                  <tr key={n}>
                    <td>
                      <strong>{n} cards</strong>
                    </td>
                    <td className="aiw-num">{peakWatts(n).toLocaleString("en-US")}W</td>
                    <td className="aiw-num">{amps(n, 240).toFixed(1)}A</td>
                    <td className="aiw-num">{amps(n, 208).toFixed(1)}A</td>
                    <td className="aiw-num">
                      {circuit(n, 240)}A / {circuit(n, 208)}A
                    </td>
                    <td className="aiw-num">
                      {(Math.round(btuPerHour(n) / 100) * 100).toLocaleString("en-US")} BTU/hr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Row className="mt-4">
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Noise</h3>
              <p className="mb-0">
                Rated 65 dB at full load, about the level of a conversation. Sound drops with distance: about 59 dB two metres away and 53 dB at four metres, which is normal open-office background.
              </p>
            </Col>
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Cooling</h3>
              <p className="mb-0">
                Sealed liquid cooling holds 65&deg;C with every card working.
                The room needs ordinary air conditioning sized for the heat
                shown above.
              </p>
            </Col>
            <Col md="4" className="mb-3">
              <h3 style={{ fontSize: "1.05rem" }}>Power</h3>
              <p className="mb-0">
                Figures are peaks with every card at full power. Circuit sizes
                keep the load under 80% of the breaker. Have an electrician
                confirm before delivery.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="aiw-band" id="faq">
        <Container>
          <div className="aiw-eyebrow mb-2">FAQ</div>
          <h2>Common questions</h2>
          <div className="aiw-faq mt-4">
            <div>
              <h3>Can it really run the full DeepSeek V4.1 Flash?</h3>
              <p className="mb-0">
                With eight cards, yes. The full-precision model needs about
                614GB of GPU memory and the eight-card build has 768GB. Six
                cards run the 4-bit version. Two and four cards run smaller
                models.
              </p>
            </div>
            <div>
              <h3>Is it for training models?</h3>
              <p className="mb-0">
                It is built for running models and fine-tuning them on your own
                documents. The cards are not linked with NVLink, so it is not
                the right machine for training large models from scratch.
              </p>
            </div>
            <div>
              <h3>How do multi-agent workflows run on it?</h3>
              <p className="mb-0">
                Each agent is one more request to the same model server, which
                answers many at once. Comparable four-card systems have been
                measured serving 32 requests together at about 20 to 30 tokens
                per second each. With eight cards you can also keep a large
                planning model on some cards and fast worker models on the
                rest.
              </p>
            </div>
            <div>
              <h3>Can I start small and add cards?</h3>
              <p className="mb-0">
                Yes. Every tower has cooling and power for eight cards, so a
                two-card build can grow to eight.
              </p>
            </div>
            <div>
              <h3>Can I use RTX 5090 cards?</h3>
              <p className="mb-0">
                The barebone supports them. Fully built systems ship with RTX
                PRO 6000 cards, which have three times the memory per card.
              </p>
            </div>
            <div>
              <h3>Why is the complete-unit price an estimate?</h3>
              <p className="mb-0">
                Graphics cards are passed through at our cost with no markup,
                and card and memory prices change month to month. Your quote
                fixes the price for your exact build.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="aiw-quote" id="quote">
        <Container>
          <Row>
            <Col lg="5" className="mb-4">
              <h2>Request a quote</h2>
              <p>
                Tell us about your company and we will come back with a fixed
                price, lead time and delivery plan.
              </p>
              <p className="aiw-muted">Selected build: {buildSummary}</p>
            </Col>
            <Col lg="7">
              <form onSubmit={submitQuote}>
                <Row>
                  <Col md="6">
                    <FormGroup>
                      <Label for="aiw-name">Name</Label>
                      <Input id="aiw-name" required value={form.name} onChange={onField("name")} />
                    </FormGroup>
                  </Col>
                  <Col md="6">
                    <FormGroup>
                      <Label for="aiw-company">Company</Label>
                      <Input id="aiw-company" required value={form.company} onChange={onField("company")} />
                    </FormGroup>
                  </Col>
                </Row>
                <FormGroup>
                  <Label for="aiw-email">Work email</Label>
                  <Input id="aiw-email" type="email" required value={form.email} onChange={onField("email")} />
                </FormGroup>
                <FormGroup>
                  <Label for="aiw-notes">What do you want to run?</Label>
                  <Input id="aiw-notes" type="textarea" rows="4" value={form.notes} onChange={onField("notes")} />
                </FormGroup>
                <Button color="success" size="lg" type="submit">
                  Send request
                </Button>
              </form>
            </Col>
          </Row>
        </Container>
      </section>

      <footer className="aiw-footer">
        <Container>
          &copy; {new Date().getFullYear()} Fourward Systems. Prices in USD
          before tax and shipping. Model names belong to their owners.
        </Container>
      </footer>
    </div>
  );
};

export default AIWorkstation;
