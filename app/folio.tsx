import { memo } from "react";
function Drawing({ kind }: { kind: number }) {
  return (
    <svg
      viewBox="0 0 300 210"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden
    >
      {kind === 0 ? (
        <>
          <path
            d="M16 28h268v141H16z M18 114h264M107 28v84m0 12v45m55-141v84m0 12v45m10-98h110m-60-43v43M28 39h68v41H28zM30 146h64m-60-7v14m54-14v14m100-65h65v12h-65z"
            strokeWidth="2.7"
          />
          {Array.from({ length: 13 }, (_, i) => (
            <path d={"M131 " + (34 + 5 * i) + "h26"} key={i} />
          ))}
          <path
            d="M16 182v10m0-5h268m0-5v10M6 28v141M109 132a22 22 0 0 0 22-21M42 55h44v15H42zM16 17h268"
            strokeWidth=".6"
          />
        </>
      ) : kind === 1 ? (
        <>
          <path d="M19 108 64 53l104-38 47 43v91l-106 46-90-43z M19 108l92 35 104-47m-106 99v-94l-45-48m45 48 106-43M19 108l92-36 57-57m-57 57v70m-43-18v47m-24-54v45m92-30v51m26-62v51m27-62v51M112 152l103-45M30 102l33-38 35 42v78" />
          <path
            d="M17 158l91 42 119-50M74 106 188 65M19 97l44-52 109-39 53 49M218 75l55 21v52l-83 35-34-13m67-58 50-16m-27 10v54"
            strokeDasharray="4 3"
          />
        </>
      ) : kind === 2 ? (
        <>
          <path
            d="M10 173h280M24 173V85l52-52 52 52v88M19 87l57-58 57 58m-4 12h69v74m-69-66h69M34 173V89l42-43 42 43v84M34 94h84m-84 33h84M198 173V80l41-41 41 41v93m-75 0V85h68v88M76 46v126m-21-99v99m42-99v99m111-53h64m-33-34v86M144 112h38v60h-38z"
            strokeWidth="2"
          />
          <path
            d="M10 27h279M12 85h275M10 127h280M13 185h274"
            strokeDasharray="4 3"
          />
        </>
      ) : (
        <>
          {[25, 45, 65, 85].map((r) => (
            <circle key={r} cx="150" cy="105" r={r} />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              d="M150 19V89"
              transform={"rotate(" + i * 15 + " 150 105)"}
            />
          ))}
          <path
            d="M53 106Q147-52 249 106Q150 184 53 106"
            fill="currentColor"
            opacity=".21"
          />
          <path d="M25 105h250M150 8v194" />
        </>
      )}
    </svg>
  );
}
export const Folio = memo(function Folio({
  book,
  again,
}: {
  book: () => void;
  again: () => void;
}) {
  return (
    <div className="folio">
      <section className="coverSheet">
        <div>
          <small>Velora &nbsp; / &nbsp; Residence 01</small>
          <h2>Ardmere</h2>
          <p>Oliveto Lario, Lake Como</p>
          <p>
            Seven bedrooms, a private boathouse and a guest annexe on 5,000 m²
            of lakeside parkland.
          </p>
        </div>
        <strong>Architecture</strong>
        <span>700 m² &nbsp; / &nbsp; 7 beds &nbsp; / &nbsp; 6 baths</span>
      </section>
      <section className="sheets">
        <div>
          <small>01 &nbsp; Site</small>
          <h3>Analysis</h3>
          <Drawing kind={3} />
          <p>
            The lake faces the main living spaces. Tall glazing frames the
            ridgeline from both floors.
          </p>
          <Drawing kind={2} />
          <h3>Interior</h3>
          {[0, 1, 2].map((i) => (
            <img
              key={i}
              alt={["Lounge", "Kitchen", "Suite"][i]}
              src={"./media/tour" + i + ".webp"}
            />
          ))}
        </div>
        <div>
          <small>02 &nbsp; Structure</small>
          <h3>Form</h3>
          <Drawing kind={1} />
          <p>Two gabled volumes meet at a double-height entrance hall.</p>
          <Drawing kind={2} />
          <small>Lake elevation</small>
          <Drawing kind={1} />
          <Drawing kind={0} />
          <small>Concept plan</small>
        </div>
        <div>
          <small>03 &nbsp; Layout</small>
          <h3>Spatial function</h3>
          <Drawing kind={0} />
          <div className="swatches">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p>Oak, limestone, charcoal steel and warm plaster.</p>
          <Drawing kind={2} />
          <h3>Environmental response</h3>
          <img src="./media/lake.webp" alt="Ardmere lakefront" />
          <p>
            Deep eaves shelter the terrace. The study opens toward the
            mountains.
          </p>
          <small>Illustrative design study</small>
        </div>
      </section>
      <div className="folioEnd">
        <span>Ardmere &nbsp; / &nbsp; Price on request</span>
        <button className="glass" onClick={again}>
          Replay tour
        </button>
        <button className="pill" onClick={book}>
          Book a viewing
        </button>
      </div>
    </div>
  );
});
