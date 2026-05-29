import React, { useEffect, useMemo, useState } from "react";
import {
  doc,
  onSnapshot,
  setDoc
} from "firebase/firestore";

import { db } from "./firebase";

const peopleInitial = [
  "Javier",
  "Amigo/a 1",
  "Amigo/a 2",
  "Amigo/a 3"
];

function getFridaysAndSaturdays(startDate, endDate) {
  const dates = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    const day = current.getDay();

    if (day === 5 || day === 6) {
      dates.push(new Date(current));
    }

    current.setDate(current.getDate() + 1);
  }

  return dates;
}

function formatDate(date) {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

export default function App() {
  const [people, setPeople] = useState(peopleInitial);
  const [busy, setBusy] = useState({});
  const [newPerson, setNewPerson] = useState("");

  const dates = useMemo(() => {
    return getFridaysAndSaturdays(
      new Date("2026-09-01"),
      new Date("2026-12-31")
    );
  }, []);

  // FIREBASE REALTIME

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "planning", "main"),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();

          setBusy(data.busy || {});
          setPeople(data.people || peopleInitial);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  const saveData = async (updatedBusy, updatedPeople = people) => {
    await setDoc(doc(db, "planning", "main"), {
      busy: updatedBusy,
      people: updatedPeople
    });
  };

  const toggleBusy = async (person, key) => {
    const updatedBusy = {
      ...busy,
      [person]: {
        ...(busy[person] || {}),
        [key]: !busy[person]?.[key]
      }
    };

    setBusy(updatedBusy);

    await saveData(updatedBusy);
  };

  const addPerson = async () => {
    const trimmed = newPerson.trim();

    if (!trimmed) return;

    const updatedPeople = [...people, trimmed];

    setPeople(updatedPeople);
    setNewPerson("");

    await saveData(busy, updatedPeople);
  };

  const removePerson = async (person) => {
    const updatedPeople = people.filter((p) => p !== person);

    const updatedBusy = { ...busy };

    delete updatedBusy[person];

    setPeople(updatedPeople);
    setBusy(updatedBusy);

    await saveData(updatedBusy, updatedPeople);
  };

  const availableDates = dates.filter((date) => {
    const key = dateKey(date);

    return people.every((person) => !busy[person]?.[key]);
  });
  const rankedDates = dates
  .map((date) => {
    const key = dateKey(date);

    const busyPeople = people.filter(
      (person) => busy[person]?.[key]
    );

    const freePeople = people.filter(
      (person) => !busy[person]?.[key]
    );

    return {
      date,
      key,
      freeCount: freePeople.length,
      busyCount: busyPeople.length,
      freePeople,
      busyPeople
    };
  })
  .sort((a, b) => {
    if (b.freeCount !== a.freeCount) {
      return b.freeCount - a.freeCount;
    }
  
    return a.date - b.date;
  });

  return (
    <div
      style={{
        fontFamily: "Arial",
        padding: 20,
        background: "#f3f4f6",
        minHeight: "100vh"
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto"
        }}
      >
        <h1 style={{ fontSize: 42 }}>
          La Estacional 🍻
        </h1>

        <p>
          Marca los días ocupados y la app calculará automáticamente
          qué fechas están libres para todos.
        </p>

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 16,
            marginTop: 20,
            marginBottom: 20
          }}
        >
          <h2>Fechas disponibles para todos</h2>

          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))"
            }}
          >
            {availableDates.map((date) => (
              <div
                key={dateKey(date)}
                style={{
                  background: "#dcfce7",
                  padding: 14,
                  borderRadius: 12,
                  fontWeight: "bold"
                }}
              >
                {formatDate(date)}
              </div>
            ))}
          </div>
        </div>
        <div
  style={{
    background: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20
  }}
>
  <h2>Ranking de mejores días</h2>

  {rankedDates.slice(0, 20).map((item, index) => (
    <div
      key={item.key}
      style={{
        padding: 14,
        marginBottom: 10,
        borderRadius: 12,
        background: index < 3 ? "#dcfce7" : "#f9fafb",
        border: "1px solid #e5e7eb"
      }}
    >
      <strong>
        #{index + 1} — {formatDate(item.date)}
      </strong>

      <div>
        {item.freeCount} de {people.length} personas libres
      </div>

      {item.busyPeople.length > 0 && (
        <div
          style={{
            fontSize: 13,
            color: "#666",
            marginTop: 5
          }}
        >
          Ocupados: {item.busyPeople.join(", ")}
        </div>
      )}
    </div>
  ))}
</div>
        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 16
          }}
        >
          <h2>Incluye tu nombre y en la columna pulsa en los días ocupados</h2>

          <div
            style={{
              display: "flex",
              gap: 10,
              marginBottom: 20
            }}
          >
            <input
              value={newPerson}
              onChange={(e) =>
                setNewPerson(e.target.value)
              }
              placeholder="Nombre"
              style={{
                padding: 10,
                borderRadius: 8,
                border: "1px solid #ccc"
              }}
            />

            <button
              onClick={addPerson}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: 8,
                background: "black",
                color: "white",
                cursor: "pointer"
              }}
            >
              Añadir
            </button>
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse"
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: 10
                  }}
                >
                  Fecha
                </th>

                {people.map((person) => (
                  <th key={person}>{person}</th>
                ))}

                <th>Resultado</th>
              </tr>
            </thead>

            <tbody>
              {dates.map((date) => {
                const key = dateKey(date);

                const allFree = people.every(
                  (person) => !busy[person]?.[key]
                );

                return (
                  <tr key={key}>
                    <td
                      style={{
                        padding: 10,
                        fontWeight: "bold"
                      }}
                    >
                      {formatDate(date)}
                    </td>

                    {people.map((person) => {
                      const isBusy =
                        busy[person]?.[key];

                      return (
                        <td
                          key={person}
                          style={{
                            textAlign: "center",
                            padding: 8
                          }}
                        >
                          <button
                            onClick={() =>
                              toggleBusy(person, key)
                            }
                            style={{
                              background: isBusy
                                ? "#fecaca"
                                : "#bbf7d0",
                              border: "none",
                              padding: "8px 12px",
                              borderRadius: 8,
                              cursor: "pointer",
                              fontWeight: "bold"
                            }}
                          >
                            {isBusy
                              ? "Ocupado"
                              : "Libre"}
                          </button>
                        </td>
                      );
                    })}

                    <td
                      style={{
                        textAlign: "center"
                      }}
                    >
                      {allFree ? "✅" : "❌"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ marginTop: 20 }}>
            <h3>Participantes</h3>

            {people.map((person) => (
              <div
                key={person}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 10,
                  background: "#f9fafb",
                  borderRadius: 8,
                  marginBottom: 8
                }}
              >
                {person}

                <button
                  onClick={() =>
                    removePerson(person)
                  }
                  style={{
                    border: "none",
                    background: "#ef4444",
                    color: "white",
                    borderRadius: 8,
                    padding: "6px 10px",
                    cursor: "pointer"
                  }}
                >
                  X
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}