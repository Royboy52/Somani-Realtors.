"use client";
import { useEffect, useState, useRef } from "react";
import {
  Heart,
  Menu,
  X,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BedDouble,
  Bath,
  Maximize,
  Plus,
  Search,
  Check,
  CalendarDays,
  Rotate3d,
  SlidersHorizontal,
} from "lucide-react";
import { homes, Home, euro, windows, day } from "./homes";
import Tour from "./tour";

type Panel =
  | "tour"
  | "detail"
  | "viewing"
  | "contact"
  | "requests"
  | "success"
  | "menu"
  | "privacy"
  | "saved"
  | "compare"
  | null;
type RequestInfo = {
  id: string;
  property: string;
  date: string;
  window: string;
  status: string;
};
function Brand() {
  return (
    <a href="#home" className="brand" aria-label="Velora Estates home">
      <svg width="48" height="43" viewBox="0 0 56 46" fill="none" aria-hidden>
        <path
          d="M1 4h13l14 31L42 4h13M6 4l19 39h6L50 4M20 4l8 18 8-18"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
      <span>
        Velora<small>Estates</small>
      </span>
    </a>
  );
}
function Facts({ h }: { h: Home }) {
  return (
    <div className="facts">
      <span>
        <BedDouble />
        {h.beds} beds
      </span>
      <span>
        <Bath />
        {h.baths} {h.baths === 1 ? "bath" : "baths"}
      </span>
      <span>
        <Maximize />
        {h.area} m²
      </span>
    </div>
  );
}
function List({
  name,
  options,
  value,
  change,
}: {
  name: string;
  options: string[][];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <label className="select">
      <select
        aria-label={name}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map(([v, l]) => (
          <option value={v} key={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

export default function Page() {
  const [slide, setSlide] = useState(0),
    [saved, setSaved] = useState<string[]>([]),
    [panel, setPanel] = useState<Panel>(null),
    [home, choose] = useState(homes[0]),
    [photo, setPhoto] = useState(0),
    [zoom, setZoom] = useState(false),
    [room, setRoom] = useState(0);
  const [q, search] = useState(""),
    [type, setType] = useState(""),
    [max, budget] = useState(""),
    [beds, setBeds] = useState(""),
    [sort, order] = useState(""),
    [refine, filter] = useState(false);
  const [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [records, update] = useState<RequestInfo[]>([]),
    [receipt, confirm] = useState(""),
    [visit, isVisit] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const warm = setTimeout(() => {
      void import("./house").catch(() => {});
      const im = new Image();
      im.src = "./media/vista.webp";
    }, 900);
    return () => clearTimeout(warm);
  }, []);
  const selected = homes.filter((h) => saved.includes(h.code));
  function toggle(h: Home) {
    const a = saved.includes(h.code)
      ? saved.filter((v) => v !== h.code)
      : [...saved, h.code];
    setSaved(a);
    try {
      localStorage.setItem("velora:saved", JSON.stringify(a));
    } catch {}
  }
  function display(p: Panel) {
    setZoom(false);
    fail("");
    setPanel(p);
  }
  function details(h: Home) {
    choose(h);
    setPhoto(0);
    display("detail");
  }
  function book(h: Home) {
    choose(h);
    display("viewing");
  }
  function tour(index = 0, animate = false) {
    const fly =
      animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRoom(fly ? -1 : index);
    choose(homes[0]);
    display("tour");
    setZoom(fly);
  }
  function move(n: number) {
    setSlide((s) => (s + n + 4) % 4);
  }
  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem("velora:saved") || "[]");
      if (Array.isArray(a)) setSaved(a);
    } catch {}
    const link = () => {
      const h = homes.find((v) => location.hash === "#" + v.code);
      if (h) details(h);
    };
    link();
    window.addEventListener("hashchange", link);
    return () => {
      window.removeEventListener("hashchange", link);
    };
  }, []);
  useEffect(() => {
    const d = dialog.current!;
    if (panel) {
      if (!d.open) d.showModal();
      document.body.style.overflow = "hidden";
      d.scrollTop = 0;
      d.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    } else {
      d.close();
      document.body.style.overflow = "";
      if (homes.some((h) => location.hash === "#" + h.code))
        history.replaceState(null, "", location.pathname + "#properties");
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);
  // Pages is static. Store only the fields displayed in the local history.
  const historyKey = "velora:demo:requests:v1";
  function historyItems(): RequestInfo[] {
    const parsed = JSON.parse(localStorage.getItem(historyKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  }
  useEffect(() => {
    if (panel !== "requests") return;
    try {
      update(historyItems());
    } catch {
      fail(
        "This browser cannot open local requests. Check site storage settings.",
      );
    }
  }, [panel]);
  function cancel(id: string) {
    fail("");
    try {
      const next = historyItems().map((x) =>
        x.id === id ? { ...x, status: "Cancelled" } : x,
      );
      localStorage.setItem(historyKey, JSON.stringify(next));
      update(next);
    } catch {
      fail("Could not save this change in your browser.");
    }
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const value = (field: string) => String(form.get(field) ?? "").trim();
    const viewing = panel === "viewing";
    const date = value("date");
    if (
      value("name").length < 2 ||
      (!viewing && value("message").length < 5) ||
      (viewing &&
        (date < day(1) ||
          date > day(180) ||
          !windows.includes(value("window")) ||
          !homes.some((h) => h.code === value("property"))))
    ) {
      fail("Please check the name, date or message and try again.");
      return;
    }
    wait(true);
    try {
      const id = crypto.randomUUID();
      const item: RequestInfo = {
        id,
        property: viewing ? value("property") : "General",
        date,
        window: value("window"),
        status: "Requested",
      };
      localStorage.setItem(
        historyKey,
        JSON.stringify([item, ...historyItems()].slice(0, 50)),
      );
      confirm(id.slice(0, 8).toUpperCase());
      isVisit(viewing);
      display("success");
    } catch {
      fail("Enable browser storage to save this demo request.");
    } finally {
      wait(false);
    }
  }
  function reset() {
    search("");
    setType("");
    budget("");
    setBeds("");
    order("");
  }
  const results = homes.filter(
    (h) =>
      (!type || h.type === type) &&
      (!max || (h.price && h.price <= +max)) &&
      h.beds >= +beds &&
      (
        h.name +
        " " +
        h.town +
        " " +
        h.type +
        " " +
        h.code +
        " " +
        h.features.join(" ")
      )
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(
          q
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase(),
        ),
  );
  if (sort)
    results.sort((a, b) =>
      sort === "size"
        ? b.area - a.area
        : !a.price
          ? 1
          : !b.price
            ? -1
            : sort === "low"
              ? a.price - b.price
              : b.price - a.price,
    );
  const heart = (h: Home) => (
    <button
      aria-label={(saved.includes(h.code) ? "Remove " : "Save ") + h.name}
      aria-pressed={saved.includes(h.code)}
      className="save"
      onClick={() => toggle(h)}
    >
      <Heart
        size={20}
        fill={saved.includes(h.code) ? "currentColor" : "none"}
      />
    </button>
  );
  function card(h: Home) {
    return (
      <article key={h.code}>
        <button className="card" onClick={() => details(h)}>
          <div className="thumb">
            <img
              src={"./media/" + h.photos[0] + ".webp"}
              alt={h.name + " concept"}
              loading="lazy"
            />
            {h === homes[0] && (
              <span className="tag">
                <Rotate3d size={17} />
                Virtual tour
              </span>
            )}
          </div>
          <div className="metadata">
            <span>{h.town}</span>
            <span>{euro(h)}</span>
          </div>
          <h3>{h.name}</h3>
          <Facts h={h} />
        </button>
        {heart(h)}
      </article>
    );
  }
  const nav = (
    <>
      <a href="#properties" onClick={() => display(null)}>
        Properties
      </a>
      <button
        onClick={() =>
          tour(
            0,
            (!panel || panel === "menu") && slide === 0 && window.scrollY < 50,
          )
        }
      >
        Virtual tour
      </button>
      <a href="#about" onClick={() => display(null)}>
        About us
      </a>
      <button onClick={() => display("contact")}>Contact</button>
    </>
  );
  return (
    <main>
      <section
        className={"hero " + (zoom ? "entering" : "")}
        id="home"
        aria-label="Ardmere showcase"
      >
        <div
          className="world"
          style={{
            opacity: slide ? 0 : 1,
            visibility: panel === "tour" && !zoom ? "hidden" : "visible",
          }}
        >
          <div className="scene">
            <img
              className="sky"
              alt="Lakeside homes in the Italian Alps at blue hour"
              src="./media/lake.webp"
              fetchPriority="high"
            />
            <h1>Ardmere</h1>
            <svg width="0" height="0" className="filtersSvg" aria-hidden>
              <defs>
                <filter
                  id="ripples"
                  x="-2%"
                  width="104%"
                  y="-20%"
                  height="140%"
                  colorInterpolationFilters="sRGB"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency=".009 .3"
                    numOctaves="2"
                    seed="42"
                    result="ripples"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="ripples"
                    scale="17"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                  <feGaussianBlur stdDeviation="1.45 .8" />
                </filter>
                <filter id="leaves" colorInterpolationFilters="sRGB">
                  <feColorMatrix
                    type="matrix"
                    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 8 -10 0 1.28"
                  />
                </filter>
              </defs>
            </svg>
            <div className="reflection" aria-hidden>
              Ardmere
            </div>
            <img className="trees" alt="" src="./media/lake.webp" />
            <img className="roof" alt="" src="./media/lake.webp" />
            {!slide && (
              <button className="hotspot" onClick={() => tour(0, true)}>
                <span className="target">
                  <Plus size={21} />
                </span>
                <span className="enterText">Step inside</span>
              </button>
            )}
          </div>
        </div>
        {slide !== 0 && (
          <div
            className="roomslide"
            key={slide}
            style={{
              backgroundImage: "url(./media/tour" + (slide - 1) + ".webp)",
            }}
          >
            <button
              className="glass"
              onClick={() => tour(slide === 3 ? 0 : slide)}
            >
              <Rotate3d size={20} />
              {
                [
                  "Explore the great room",
                  "Explore the kitchen",
                  "Start the house tour",
                ][slide - 1]
              }
            </button>
          </div>
        )}
        <div className="revealVeil" aria-hidden>
          <span>V</span>
          <b>100</b>
        </div>
        <header>
          <Brand />
          <nav>{nav}</nav>
          <div className="actions">
            <button
              className="hearts"
              aria-label={"Saved properties, " + selected.length}
              onClick={() => display("saved")}
            >
              <Heart
                size={22}
                fill={selected.length ? "currentColor" : "none"}
              />
              {selected.length > 0 && <sup>{selected.length}</sup>}
            </button>
            <button className="pill" onClick={() => book(homes[0])}>
              Book a viewing
            </button>
            <button
              className="mobile"
              aria-label="Open menu"
              onClick={() => display("menu")}
            >
              <Menu />
            </button>
          </div>
        </header>
        <div className="lower">
          <button className="featured" onClick={() => details(homes[0])}>
            <span className="eyebrow">
              <MapPin size={16} />
              Oliveto Lario, Italy
            </span>
            <span className="featureTitle">Lake Como</span>
            <span className="viewLink">View property</span>
          </button>
          <a className="scroll" href="#properties">
            <span className="mouse" />
            <span>Scroll to explore</span>
          </a>
          <div className="controls">
            <div className="counter" aria-live="polite">
              0{slide + 1}
              <i>
                <b style={{ width: (slide + 1) * 25 + "%" }} />
              </i>
              <span>04</span>
            </div>
            <button
              className="circle"
              aria-label="Previous photo"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              aria-label="Next photo"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
      <section id="properties" className="collection">
        <div className="eyebrow">Lake Como · Italy</div>
        <h2>Properties for sale</h2>
        <div className="filters">
          <label className="search">
            <Search size={19} />
            <input
              aria-label="Search properties"
              placeholder="Town or property"
              type="search"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <button
            className="more"
            onClick={() => filter(!refine)}
            aria-expanded={refine}
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
          <div className={"filterList " + (refine ? "show" : "")}>
            <List
              name="Property type"
              value={type}
              change={setType}
              options={[
                ["", "Property type"],
                ["Villa", "Villas"],
                ["Apartment", "Apartments"],
              ]}
            />
            <List
              name="Maximum price"
              value={max}
              change={budget}
              options={[
                ["", "Any price"],
                ["500000", "Up to €500k"],
                ["1000000", "Up to €1M"],
                ["2000000", "Up to €2M"],
                ["3000000", "Up to €3M"],
              ]}
            />
            <List
              name="Bedrooms"
              value={beds}
              change={setBeds}
              options={["", 2, 3, 4, 5, 6].map((n) => [
                String(n),
                n ? n + "+ beds" : "Bedrooms",
              ])}
            />
          </div>
        </div>
        <div className="summary">
          <span aria-live="polite">
            {results.length} {results.length === 1 ? "home" : "homes"}
            {(q || type || max || beds) && (
              <button className="text" onClick={reset}>
                Clear filters
              </button>
            )}
          </span>
          <List
            name="Sort homes"
            value={sort}
            change={order}
            options={[
              ["", "Featured first"],
              ["low", "Lowest price"],
              ["high", "Highest price"],
              ["size", "Largest first"],
            ]}
          />
        </div>
        <div className="grid">{results.map(card)}</div>
        {!results.length && (
          <div className="empty">
            <h3>No homes match your search</h3>
            <button className="dark" onClick={reset}>
              See all properties
            </button>
          </div>
        )}
        <p className="disclaimer">
          Demo collection based on published listings. Property names, images
          and tour are illustrative. Prices and availability may change.
        </p>
      </section>
      <section id="about">
        <img
          src="./media/tour0.webp"
          alt="Illustrative lakeside living room"
          loading="lazy"
        />
        <div>
          <div className="eyebrow">About Velora Estates</div>
          <h2>A closer look at life on the lake</h2>
          <p>
            From a harbour apartment in Menaggio to a villa with its own
            boathouse in Oliveto Lario, each home offers a different way to
            experience Lake Como. Save the properties you like, compare them
            side by side or tell us what you’re looking for.
          </p>
          <button className="dark" onClick={() => display("contact")}>
            Get in touch
          </button>
        </div>
      </section>
      <footer>
        <Brand />
        <button onClick={() => display("saved")}>Saved homes</button>
        <button onClick={() => display("requests")}>My requests</button>
        <button onClick={() => display("privacy")}>
          Privacy & demo details
        </button>
      </footer>
      <dialog
        ref={dialog}
        className={panel || ""}
        onCancel={(e) => {
          e.preventDefault();
          display(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const box = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < box.left ||
              e.clientX > box.right ||
              e.clientY < box.top ||
              e.clientY > box.bottom
            )
              display(null);
          }
        }}
        aria-label={panel || "Close"}
      >
        {panel !== "tour" && (
          <button
            className="close"
            aria-label="Close"
            onClick={() => display(null)}
          >
            <X size={21} />
          </button>
        )}
        {panel === "menu" && (
          <nav>
            {nav}
            <button onClick={() => display("requests")}>My requests</button>
            <button onClick={() => book(homes[0])}>Book a viewing</button>
          </nav>
        )}
        {panel === "tour" && (
          <Tour
            initial={room}
            back={() => {
              display(null);
              window.scrollTo(0, 0);
              setSlide(0);
            }}
            book={() => book(homes[0])}
          />
        )}
        {panel === "detail" && (
          <>
            <div className="gallery">
              <img
                src={"./media/" + home.photos[photo] + ".webp"}
                alt={home.name + " illustrative view " + (photo + 1)}
              />
              <div className="controls">
                <button
                  className="circle"
                  aria-label="Previous image"
                  onClick={() =>
                    setPhoto(
                      (photo + home.photos.length - 1) % home.photos.length,
                    )
                  }
                >
                  <ChevronLeft />
                </button>
                {photo + 1} / {home.photos.length}
                <button
                  className="circle"
                  aria-label="Next image"
                  onClick={() => setPhoto((photo + 1) % home.photos.length)}
                >
                  <ChevronRight />
                </button>
              </div>
              {heart(home)}
            </div>
            <div className="info">
              <div className="eyebrow">
                {home.town}, Italy · {home.type}
              </div>
              <h2>{home.name}</h2>
              <strong>{euro(home)}</strong>
              <Facts h={home} />
              <p>{home.description}</p>
              <div className="features">
                {home.features.map((f) => (
                  <span key={f}>
                    <Check size={16} />
                    {f}
                  </span>
                ))}
              </div>
              <p className="disclaimer">
                Illustrative name and imagery. See the{" "}
                <a
                  href={
                    home.url.startsWith("https")
                      ? home.url
                      : "https://trepievi.com/property/" + home.url + "/"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  source listing ({home.code})
                </a>{" "}
                for original photos and terms.
              </p>
              <div className="row">
                <button className="dark" onClick={() => book(home)}>
                  Book a viewing
                </button>
                {home === homes[0] && (
                  <button className="border" onClick={() => tour()}>
                    <Rotate3d size={19} />
                    Virtual tour
                  </button>
                )}
              </div>
            </div>
          </>
        )}
        {panel === "saved" && (
          <>
            <h2>Saved homes</h2>
            {selected.length ? (
              <>
                <div className="row">
                  <p>Saved on this device</p>
                  {selected.length > 1 && (
                    <button
                      className="border"
                      onClick={() => display("compare")}
                    >
                      Compare homes
                    </button>
                  )}
                </div>
                <div className="grid">{selected.map(card)}</div>
              </>
            ) : (
              <>
                <p>
                  Tap the heart on any property to save it here and compare your
                  favourites.
                </p>
                <a
                  className="dark"
                  href="#properties"
                  onClick={() => display(null)}
                >
                  Browse properties
                </a>
              </>
            )}
          </>
        )}
        {panel === "compare" && (
          <>
            <h2>Compare homes</h2>
            <button className="text" onClick={() => display("saved")}>
              Back to saved homes
            </button>
            <div className="table">
              <table>
                <tbody>
                  {[
                    "Property",
                    "Town",
                    "Price",
                    "Bedrooms",
                    "Bathrooms",
                    "Area",
                    "Features",
                  ].map((title, i) => (
                    <tr key={title}>
                      <th>{title}</th>
                      {selected.map((h) => (
                        <td key={h.code}>
                          {
                            [
                              <button
                                key={h.code}
                                className="text"
                                onClick={() => details(h)}
                              >
                                {h.name}
                              </button>,
                              h.town,
                              euro(h),
                              h.beds,
                              h.baths,
                              h.area + " m²",
                              h.features.join(", "),
                            ][i]
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {(panel === "contact" || panel === "viewing") && (
          <>
            <h2>{panel === "viewing" ? "Book a viewing" : "Get in touch"}</h2>
            <form onSubmit={submit} key={panel}>
              {panel === "viewing" && (
                <>
                  <label>
                    Property
                    <select name="property" defaultValue={home.code}>
                      {homes.map((h) => (
                        <option key={h.code} value={h.code}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="pair">
                    <label>
                      Preferred date
                      <input
                        type="date"
                        required
                        name="date"
                        min={day(1)}
                        max={day(180)}
                      />
                    </label>
                    <label>
                      Time in Italy
                      <select name="window">
                        {windows.map((w) => (
                          <option key={w}>{w}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </>
              )}
              <label>
                Full name
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={90}
                  autoComplete="name"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>
              <label>
                Message {panel === "viewing" ? "(optional)" : ""}
                <textarea
                  name="message"
                  rows={3}
                  maxLength={1500}
                  minLength={panel === "contact" ? 5 : undefined}
                  required={panel === "contact"}
                />
              </label>
              <small>
                Demo only. Use sample details. The reference stays in this
                browser. No message is sent or appointment booked.
              </small>
              <button type="submit" disabled={busy} className="dark">
                {busy
                  ? "Saving…"
                  : panel === "contact"
                    ? "Submit enquiry"
                    : "Request viewing"}
              </button>
            </form>
            <button className="text" onClick={() => display("requests")}>
              My requests
            </button>
          </>
        )}
        {panel === "success" && (
          <>
            <div className="check">
              <Check />
            </div>
            <h2>{visit ? "Viewing saved" : "Enquiry saved"}</h2>
            <p>
              Your reference is <strong>{receipt}</strong>. Your request was
              saved in this browser.{" "}
              {visit
                ? "No appointment has been confirmed."
                : "No email has been sent."}
            </p>
            <button className="dark" onClick={() => display("requests")}>
              View my requests
            </button>
          </>
        )}
        {panel === "requests" && (
          <>
            <h2>My requests</h2>
            <p>Requests from this browser</p>
            {busy && <p>Loading…</p>}
            {!busy && !records.length && !error && <p>No requests yet.</p>}
            {records.map((v) => (
              <div className="record" key={v.id}>
                <strong>
                  {homes.find((h) => h.code === v.property)?.name ||
                    "General enquiry"}
                </strong>
                <p>{v.date && v.date + " · " + v.window + " · Italy"}</p>
                <small>
                  {v.id.slice(0, 8).toUpperCase()} · {v.status}
                </small>
                {v.status === "Requested" && (
                  <button
                    disabled={busy}
                    className="text"
                    onClick={() => cancel(v.id)}
                  >
                    Cancel request
                  </button>
                )}
              </div>
            ))}
          </>
        )}
        {panel === "privacy" && (
          <>
            <h2>Privacy & demo details</h2>
            <p>
              Velora Estates is a concept brand. Listing facts come from Tre
              Pievi and Prestige Property Group. The names and
              computer-generated scenes illustrate the experience. This site
              does not represent the sellers.
            </p>
            <p>
              Favourites and up to 50 demo request summaries stay in this
              browser. Contact details and messages are discarded. No emails are
              sent. Clear the site’s browser storage to delete these records.
            </p>
          </>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </dialog>
    </main>
  );
}
