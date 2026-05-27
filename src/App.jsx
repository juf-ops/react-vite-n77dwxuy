import React, { useMemo, useState } from "react";

const peopleInitial = ["Javier", "Amigo/a 1", "Amigo/a 2", "Amigo/a 3"];

function getFridaysAndSaturdays(startDate, endDate) {
  const dates = [];
  const current = new Date(startDate);
  while (current <= endDate) {
    const day = current.getDay();
    if (day === 5 || day === 6) dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

function formatDate(date) {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function groupByWeekend(dates) {
  const weekends = [];
  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    const day = date.getDay();
    if (day === 5) {
      const saturday = dates[i + 1]?.getDay() === 6 ? dates[i + 1] : null;
      weekends.push({ friday: date, saturday });
    }
  }
  return weekends;
}

export default function App() {
  const [people, setPeople] = useState(peopleInitial);
  const [newPerson, setNewPerson] = useState("");
  const [busy, setBusy] = useState({});
  const [copied, setCopied] = useState(false);

  const dates = useMemo(() => {
    return getFridaysAndSaturdays(new Date("2026-09-01"), new Date("2026-12-31"));
  }, []);

  const weekends = useMemo(() => groupByWeekend(dates), [dates]);

  const toggleBusy = (person, key) => {
    setBusy((previous) => ({
      ...previous,
      [person]: {
        ...(previous[person] || {}),
        [key]: !previous[person]?.[key],
      },
    }));
  };

  const addPerson = () => {
    const name = newPerson.trim();
    if (!name || people.includes(name)) return;
    setPeople([...people, name]);
    setNewPerson("");
  };

  const removePerson = (person) => {
    setPeople(people.filter((p) => p !== person));
    setBusy((previous) => {
      const updated = { ...previous };
      delete updated[person];
      return updated;
    });
  };

  const availableDates = dates.filter((date) => {
    const key = dateKey(date);
    return people.every((person) => !busy[person]?.[key]);
  });

  const bestWeekends = weekends
    .map((weekend) => {
      const options = [weekend.friday, weekend.saturday].filter(Boolean);
      const freeDays = options.filter((date) => {
        const key = dateKey(date);
        return people.every((person) => !busy[person]?.[key]);
      });
      return { ...weekend, freeDays };
    })
    .filter((weekend) => weekend.freeDays.length > 0);

  const copySummary = async () => {
    const text = bestWeekends.length
      ? `Opciones disponibles para todos:

${bestWeekends
  .map((weekend) =>
  weekend.freeDays
    .map((date) => `- ${formatDate(date)}`)
    .join("\\n")
)
.join("\\n")}`
      : "No hay fechas disponibles para todos con la disponibilidad actual.";

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f4f6f8; color: #111827; }
        .page { min-height: 100vh; padding: 24px; }
        .container { max-width: 1180px; margin: 0 auto; }
        .hero { background: white; border-radius: 28px; padding: 28px; box-shadow: 0 10px 30px rgba(15,23,42,.08); margin-bottom: 24px; display: grid; grid-template-columns: 1fr 260px; gap: 24px; align-items: center; }
        .badge { display: inline-block; background: #eef2f7; color: #475569; padding: 8px 12px; border-radius: 999px; font-weight: 700; font-size: 14px; margin-bottom: 14px; }
        h1 { font-size: 42px; line-height: 1.05; margin: 0; letter-spacing: -1.2px; }
        .subtitle { color: #64748b; font-size: 17px; max-width: 720px; line-height: 1.5; margin-top: 16px; }
        .counter { background: #111827; color: white; border-radius: 24px; padding: 22px; }
        .counter-label { color: #cbd5e1; font-size: 14px; margin-bottom: 8px; }
        .counter-number { font-size: 48px; font-weight: 900; margin-bottom: 14px; }
        .copy-button { width: 100%; border: none; border-radius: 14px; background: white; color: #111827; padding: 12px 14px; font-weight: 800; cursor: pointer; }
        .layout { display: grid; grid-template-columns: 300px 1fr; gap: 24px; }
        .panel { background: white; border-radius: 26px; padding: 22px; box-shadow: 0 10px 30px rgba(15,23,42,.06); }
        .side { align-self: start; position: sticky; top: 24px; }
        h2 { font-size: 24px; margin: 0 0 16px; }
        .add-row { display: flex; gap: 8px; margin-bottom: 18px; }
        input { flex: 1; min-width: 0; border: 1px solid #cbd5e1; border-radius: 14px; padding: 12px; font-size: 15px; }
        .add-button { width: 48px; border: none; border-radius: 14px; background: #111827; color: white; font-size: 26px; cursor: pointer; }
        .person { display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-radius: 16px; padding: 12px 14px; margin-bottom: 8px; font-weight: 700; }
        .delete { border: none; background: white; color: #ef4444; border-radius: 10px; padding: 7px 10px; cursor: pointer; font-weight: 900; }
        .tip { background: #fff7ed; color: #9a3412; border-radius: 18px; padding: 14px; font-size: 14px; line-height: 1.4; margin-top: 18px; }
        .options { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
        .option-card { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; border-radius: 18px; padding: 16px; }
        .option-title { font-weight: 900; margin-bottom: 8px; }
        .option-date { text-transform: capitalize; margin-top: 4px; }
        .empty { background: #fef2f2; color: #991b1b; padding: 18px; border-radius: 18px; font-weight: 700; }
        .table-panel { overflow: hidden; padding: 0; }
        .table-header { padding: 22px; border-bottom: 1px solid #e5e7eb; }
        .table-wrapper { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; min-width: 760px; }
        th { background: #f8fafc; text-align: left; padding: 14px; font-size: 14px; }
        td { padding: 10px 14px; border-top: 1px solid #eef2f7; }
        .date-cell { font-weight: 800; text-transform: capitalize; min-width: 220px; }
        .center { text-align: center; }
        .status-button { width: 100%; border: none; border-radius: 12px; padding: 10px 12px; font-weight: 800; cursor: pointer; }
        .free { background: #dcfce7; color: #166534; }
        .busy { background: #fee2e2; color: #991b1b; }
        .result { display: inline-block; border-radius: 999px; padding: 7px 12px; font-size: 13px; font-weight: 900; }
        .yes { background: #dcfce7; color: #166534; }
        .no { background: #e5e7eb; color: #4b5563; }
        @media (max-width: 850px) {
          .page { padding: 14px; }
          .hero { grid-template-columns: 1fr; padding: 22px; }
          h1 { font-size: 34px; }
          .layout { grid-template-columns: 1fr; }
          .side { position: static; }
        }
      `}</style>

      <div className="page">
        <div className="container">
          <section className="hero">
            <div>
              <div className="badge">🎉 Cena trimestral sin niños</div>
              <h1>Disponibilidad septiembre–diciembre 2026</h1>
              <p className="subtitle">
                Marca los viernes y sábados que cada persona tiene ocupados. Abajo verás automáticamente las fechas en las que podéis quedar todos.
              </p>
            </div>
            <div className="counter">
              <div className="counter-label">Fechas posibles para todos</div>
              <div className="counter-number">{availableDates.length}</div>
              <button onClick={copySummary} className="copy-button">
                {copied ? "Resumen copiado" : "Copiar resumen"}
              </button>
            </div>
          </section>

          <div className="layout">
            <aside className="panel side">
              <h2>Grupo</h2>
              <div className="add-row">
                <input
                  value={newPerson}
                  onChange={(e) => setNewPerson(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPerson()}
                  placeholder="Nombre"
                />
                <button onClick={addPerson} className="add-button">+</button>
              </div>

              {people.map((person) => (
                <div key={person} className="person">
                  <span>{person}</span>
                  <button onClick={() => removePerson(person)} className="delete">×</button>
                </div>
              ))}

              <div className="tip">
                Consejo: cada persona solo tiene que marcar sus días ocupados. Lo que no esté marcado se considera disponible.
              </div>
            </aside>

            <main>
              <section className="panel" style={{ marginBottom: 24 }}>
                <h2>Mejores opciones</h2>
                {bestWeekends.length > 0 ? (
                  <div className="options">
                    {bestWeekends.slice(0, 12).map((weekend, index) => (
                      <div key={index} className="option-card">
                        <div className="option-title">✓ Disponible para todos</div>
                        {weekend.freeDays.map((date) => (
                          <div key={dateKey(date)} className="option-date">{formatDate(date)}</div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty">No hay ninguna fecha libre para todos.</div>
                )}
              </section>

              <section className="panel table-panel">
                <div className="table-header">
                  <h2>Calendario de ocupación</h2>
                  <p className="subtitle" style={{ margin: 0, fontSize: 15 }}>
                    Pulsa una celda para marcarla como ocupada.
                  </p>
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        {people.map((person) => <th key={person} className="center">{person}</th>)}
                        <th className="center">Resultado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dates.map((date) => {
                        const key = dateKey(date);
                        const isFreeForAll = people.every((person) => !busy[person]?.[key]);
                        return (
                          <tr key={key}>
                            <td className="date-cell">{formatDate(date)}</td>
                            {people.map((person) => {
                              const isBusy = !!busy[person]?.[key];
                              return (
                                <td key={person} className="center">
                                  <button
                                    onClick={() => toggleBusy(person, key)}
                                    className={`status-button ${isBusy ? "busy" : "free"}`}
                                  >
                                    {isBusy ? "Ocupado" : "Libre"}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="center">
                              <span className={`result ${isFreeForAll ? "yes" : "no"}`}>
                                {isFreeForAll ? "Vale" : "No"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
