import React, { useState } from "react";
import { Container, Row, Col, Button, Input, FormGroup, Label } from "reactstrap";

import "assets/css/ai-workstation.css";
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

const ENTRY_BUILD = { gpus: 2, ramGb: 256, storageId: "2x4" };
const TOP_BUILD = { gpus: 8, ramGb: 1024, storageId: "2x4" };

const Tower = () => (
  <svg
    className="aiw-tower"
    viewBox="0 0 300 400"
    role="img"
    aria-label="Illustration of the tower workstation on casters"
  >
    <rect x="40" y="20" width="220" height="340" rx="10" fill="#1b2d4a" />
    <rect x="40" y="20" width="220" height="340" rx="10" fill="none" stroke="#3a5378" strokeWidth="2" />
    <rect x="60" y="44" width="110" height="60" rx="4" fill="none" stroke="#2dce89" strokeWidth="2" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <g key={i}>
        <rect x="60" y={124 + i * 22} width="110" height="14" rx="3" fill="#0b1526" />
        <rect x="64" y={128 + i * 22} width="60" height="6" rx="3" fill="#2dce89" opacity={0.35 + i * 0.08} />
      </g>
    ))}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
      <rect key={i} x={186 + i * 7} y="44" width="3" height="292" rx="1.5" fill="#3a5378" />
    ))}
    <rect x="60" y="306" width="110" height="30" rx="4" fill="#0b1526" />
    <circle cx="80" cy="374" r="12" fill="#3a5378" />
    <circle cx="220" cy="374" r="12" fill="#3a5378" />
  </svg>
);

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
  const [mode, setMode] = useState("built");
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
    ? `Fully built: ${gpus} x RTX PRO 6000, 2 x Xeon, ${ramLabel} RAM, ${storageLabel} (estimate ${usd(price)})`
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
            <Col lg="7">
              <div className="aiw-eyebrow mb-3">{PRODUCT_NAME}</div>
              <h1>Private AI that never leaves your building.</h1>
              <p className="aiw-lead mt-4">
                One tower with up to eight NVIDIA RTX PRO 6000 cards and 768GB
                of GPU memory. Enough to run the full DeepSeek V4.1 Flash for
                your whole company, on your own premises, with no cloud and no
                per-seat fees.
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
            <Col lg="5" className="mt-5 mt-lg-0">
              <Tower />
            </Col>
          </Row>
          <Row className="aiw-stats">
            {[
              ["768GB", "GPU memory with eight cards"],
              ["2 to 8", "RTX PRO 6000 96GB cards"],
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
          <div className="aiw-eyebrow mb-2">Two ways to buy</div>
          <h2>Bring your own parts, or have us build it</h2>
          <Row className="mt-4">
            <Col md="6" className="mb-4">
              <div className="aiw-card">
                <h3>Barebone</h3>
                <div className="aiw-price">{usd(PRICING.barebone)}</div>
                <div className="aiw-muted">before tax and shipping</div>
                <ul className="aiw-ticks">
                  <li>Tower chassis on casters</li>
                  <li>Dual-Xeon motherboard and power supplies</li>
                  <li>Liquid cooling for up to eight GPUs</li>
                  <li>Fits RTX PRO 6000 Server Edition or RTX 5090</li>
                </ul>
                <p className="aiw-muted mt-3 mb-0">
                  Processors, memory, drives and graphics cards not included.
                </p>
              </div>
            </Col>
            <Col md="6" className="mb-4">
              <div className="aiw-card aiw-card-dark">
                <h3>Fully built</h3>
                <div className="aiw-price">from {usd(builtPrice(ENTRY_BUILD))}</div>
                <div className="aiw-muted">
                  estimate before tax and shipping; {usd(topPrice)} with eight cards and 1TB
                </div>
                <ul className="aiw-ticks">
                  <li>2, 4, 6 or 8 RTX PRO 6000 96GB cards</li>
                  <li>Two Xeon processors, up to 1TB memory</li>
                  <li>Enterprise NVMe storage</li>
                  <li>Assembled, tested under load and ready to run</li>
                </ul>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section id="configure">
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
                    { value: "built", label: "Fully built" },
                    { value: "barebone", label: "Barebone" },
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
                <div className="aiw-muted">{isBuilt ? "Estimated price" : "Price"}</div>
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

      <section className="aiw-band" id="models">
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

      <section className="aiw-band" id="requirements">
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
                Rated 65 dB at full load, about the level of a conversation.
                A few steps from desks it blends into normal office sound.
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

      <section id="faq">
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
              <h3>Why is the built price an estimate?</h3>
              <p className="mb-0">
                Graphics card and memory prices change month to month. Your
                quote fixes the price for your exact build.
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
