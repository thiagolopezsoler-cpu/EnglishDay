import { useEffect, useState, useRef } from 'react';
import './App.css';
import BackgroundEffects from './BackgroundEffects';

function normalizeAnswer(s = '') {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]/g, '');
}

function buildQuestionsPool() {
  // Preguntas en español; cada letra tiene varias alternativas para variar en cada partida
  return {
    A: [
      { q: 'Hoja que aparece en la bandera de Canadá (en español)', a: 'Arce' },
      { q: 'Provincia con capital St. John\'s (abreviada: Tienen esa isla)', a: 'Terranova' }
    ],

    B: [
      { q: 'Parque nacional en Alberta famoso por sus lagos turquesa', a: 'Banff' }
    ],
    C: [
      { q: 'Capital de Canadá', a: 'Ottawa' },
      { q: 'Torre famosa en Toronto', a: 'CN Tower' }
    ],
    E: [
      { q: 'Idioma oficial junto al inglés', a: 'Francés' }
    ],
    F: [
      { q: 'Cantante canadiense nacido en Toronto: conocido por canciones como "Hotline Bling"', a: 'Drake' },
      { q: 'Cantante canadiense nacido en London, Ontario, famoso pop', a: 'Justin Bieber' }
    ],
    H: [
      { q: 'Nombre del grupo de islas y territorios donde se puede ver la Aurora Boreal (ej: Yukon)', a: 'Yukon' }
    ],
    I: [
      { q: 'Gran cascada en la frontera entre Canadá y EE. UU.', a: 'Niagara' },
      { q: 'Nombre del fenómeno luminoso polar (en inglés o español)', a: 'Aurora' }
    ],
    J: [
      { q: 'Parque nacional grande en las Rocosas canadienses: empieza con J', a: 'Jasper' }
    ],
    L: [
      { q: 'Ciudad más grande de Canadá conocida por su Torre CN', a: 'Toronto' }
    ],
    N: [
      { q: 'Bahía conocida por tener las mareas más altas del mundo', a: 'Bay of Fundy' },
      { q: 'Provincia con la ciudad de Halifax (abreviada: Nueva ___)', a: 'Escocia' }
    ],
    O: [
      { q: 'Letra para practicar: Capital que empieza con O (respuesta en la a anterior también válida)', a: 'Ottawa' }
    ],
    P: [
      { q: 'País con la frontera terrestre más larga con Canadá', a: 'Estados Unidos' }
    ],
    R: [
      { q: 'Festival y escena musical: ejemplo de cantautor canadiense: Leonard ___', a: 'Cohen' }
    ],
    S: [
      { q: 'Nombre del estadio/tower de Toronto (abreviatura y dos letras: "CN Tower")', a: 'CN Tower' }
    ],
    T: [
      { q: 'Ciudad más poblada de Canadá', a: 'Toronto' }
    ]
    // Agregá más letras/preguntas si querés desde aquí
  };
}

function Pasapalabra({ onBack }) {
  const pool = useRef(buildQuestionsPool());
  const [rosco, setRosco] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState('');
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ correct: 0, wrong: 0 });
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startGame() {
    // Construir rosco: tomar una letra por cada clave del pool y elegir aleatoriamente la pregunta
    const keys = Object.keys(pool.current);
    const generated = keys.map((letter) => {
      const options = pool.current[letter];
      const pick = options[Math.floor(Math.random() * options.length)];
      return {
        letter,
        q: pick.q,
        a: pick.a,
        status: 'pending', // pending | correct | wrong | passed
        attempts: 0
      };
    });

    setRosco(generated);
    setCurrentIndex(0);
    setInput('');
    setRunning(true);
    setStats({ correct: 0, wrong: 0 });
    setFinished(false);
  }

  function goToNextPending(fromIndex = currentIndex) {
    if (!rosco || rosco.length === 0) return;
    const n = rosco.length;
    let i = (fromIndex + 1) % n;
    let loops = 0;
    while (rosco[i].status !== 'pending' && loops < n) {
      i = (i + 1) % n;
      loops += 1;
    }
    // Si no quedan pendientes, marcar terminado
    const pendientes = rosco.filter((r) => r.status === 'pending');
    if (pendientes.length === 0) {
      setFinished(true);
      setRunning(false);
      return;
    }
    setCurrentIndex(i);
    setInput('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!running || finished) return;
    const answerNormalized = normalizeAnswer(input);
    const correctNormalized = normalizeAnswer(rosco[currentIndex].a);
    const isCorrect = answerNormalized === correctNormalized;

    const updated = rosco.map((r, idx) => {
      if (idx !== currentIndex) return r;
      return {
        ...r,
        status: isCorrect ? 'correct' : 'wrong',
        attempts: r.attempts + 1
      };
    });

    setRosco(updated);
    setStats((s) => ({ correct: s.correct + (isCorrect ? 1 : 0), wrong: s.wrong + (isCorrect ? 0 : 1) }));

    // Ir al siguiente pendiente
    setTimeout(() => goToNextPending(currentIndex), 300);
  }

  function handlePass() {
    if (!running || finished) return;
    const updated = rosco.map((r, idx) => {
      if (idx !== currentIndex) return r;
      return { ...r, status: 'passed', attempts: r.attempts + 1 };
    });
    setRosco(updated);
    // buscar siguiente pendiente
    setTimeout(() => goToNextPending(currentIndex), 100);
  }

  function revealAnswer(idx) {
    const updated = rosco.map((r, i) => (i === idx ? { ...r, status: 'wrong' } : r));
    setRosco(updated);
    setStats((s) => ({ ...s, wrong: s.wrong + 1 }));
  }

  return (
    <section className="principal game-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Juego: Pasapalabra - Canadá</h1>
        <div>
          <button onClick={startGame}>Reiniciar</button>
          <button onClick={onBack} style={{ marginLeft: 8 }}>Salir</button>
        </div>
      </div>

      <div className="rosco-row" style={{ marginTop: 16 }}>
        {rosco.map((r, idx) => (
          <div
            key={r.letter}
            className={`rosco-letter ${r.status} ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => setCurrentIndex(idx)}
            title={r.q}
          >
            {r.letter}
          </div>
        ))}
      </div>

      {!finished && rosco.length > 0 && (
        <div className="question-area">
          <div className="question-card">
            <div className="question-letter">{rosco[currentIndex].letter}</div>
            <div className="question-text">{rosco[currentIndex].q}</div>
            <form onSubmit={handleSubmit} style={{ marginTop: 8 }}>
              <input
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribí tu respuesta y presioná Enter"
              />
              <div style={{ marginTop: 8 }}>
                <button type="submit">Enviar</button>
                <button type="button" onClick={handlePass} style={{ marginLeft: 8 }}>Pasar</button>
                <button type="button" onClick={() => revealAnswer(currentIndex)} style={{ marginLeft: 8 }}>Revelar</button>
              </div>
            </form>
          </div>

          <div className="game-stats">
            <p>Correctas: {stats.correct}</p>
            <p>Incorrectas: {stats.wrong}</p>
            <p>Pendientes: {rosco.filter(r => r.status === 'pending').length}</p>
          </div>
        </div>
      )}

      {finished && (
        <div className="game-result">
          <h2>Partida finalizada</h2>
          <p>Aciertos: {stats.correct} — Errores: {stats.wrong}</p>
          <div className="result-list">
            {rosco.map((r, idx) => (
              <div key={r.letter} className={`result-item ${r.status}`}>
                <strong>{r.letter}</strong>: {r.q} — <em>{r.a}</em> ({r.status})
              </div>
            ))}
          </div>
          <button onClick={startGame}>Jugar otra vez</button>
        </div>
      )}

      <style>{`
        .rosco-row { display:flex; flex-wrap:wrap; gap:8px }
        .rosco-letter { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; border:2px solid #ddd }
        .rosco-letter.pending { background:transparent }
        .rosco-letter.correct { background:#c8f7c5; border-color:#2e8b57 }
        .rosco-letter.wrong { background:#ffd6d6; border-color:#d9534f }
        .rosco-letter.passed { background:#f0f0f0 }
        .rosco-letter.active { box-shadow:0 0 0 3px rgba(0,0,0,0.08) }
        .question-area { display:flex; gap:24px; margin-top:16px }
        .question-card { padding:12px; border-radius:8px; border:1px solid #ddd; min-width:420px }
        .question-letter { font-size:28px; font-weight:700 }
        .question-text { margin-top:8px }
        input { width:100%; padding:8px; margin-top:6px }
        .game-stats { min-width:140px }
        .result-list { margin-top:12px }
        .result-item { padding:6px 0; border-bottom:1px dashed #eee }
      `}</style>
    </section>
  );
}

function App() {
  // ----------------------------
  // Estados
  // ----------------------------
  const [side, setSide] = useState('intro'); // Intro | Facts | Places | Game
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [selectedFact, setSelectedFact] = useState(null);

  // ----------------------------
  // Datos: Facts
  // ----------------------------
  const factsData = [
    {
      title: 'Famous People',
      content: 'Some of Canada’s most influential artists and actors.',
      description: `
- Drake: Born October 24, 1986 in Toronto. Multiple Grammy Awards.
- Justin Bieber: Born March 1, 1994 in London, Ontario. Global pop icon.
- The Weeknd: Born February 16, 1990 in Toronto. Famous solo music career.
- Jim Carrey: Born January 17, 1962 in Newmarket. Comedian and actor known for energetic style.
      `,
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0jrz4xEj_QD7ARAEi4jaEG8z3ba8yZn9bIA&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWSybcacnErKTAOIJHArOegV2jwRnJBh2R7w&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRd2DKHQ9Hb9XPF5mnOlQGgQCAFnXFKzqhyEg&s',
        'https://www.rollingstone.com/wp-content/uploads/2018/06/rs-174854-MSDACVE_EC017_H.jpg?w=1581&h=1054&crop=1'
      ]
    },
    {
      title: 'Culture',
      content: 'Canada is multicultural, bilingual, and rich in heritage.',
      description:
        'Canada supports arts, festivals, music, and community events. It celebrates diversity and funds initiatives to promote Canadian music and performing arts.',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpNf7uDelUXTRQVkqZ2oBxSNXo40PStZkbrQ&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAKp3kGZZn3fsF8solSXCr02yyXw93V78jZg&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRByFMZiv0A2kx3H4qwofYac-VJgBzcSx4uDw&s'
      ]
    },
    {
      title: 'Jobs in Demand',
      content: 'Some of the most sought-after careers in Canada.',
      description:
        'Healthcare professionals, IT specialists, engineers, and skilled trades are highly demanded in Canada’s labor market.',
      images: [
        'https://getincanada.ca/wp-content/uploads/2023/11/what-are-the-top-10-in-demand-jobs-in-canada-1024x1024.webp'
      ]
    },
    {
      title: 'History Timeline',
      content: 'Key events in Canadian history.',
      description: [
        { year: 'Before 1500', event: 'Indigenous peoples inhabit Canada.' },
        { year: '1497', event: 'John Cabot claims land for England.' },
        { year: '1534', event: 'Jacques Cartier explores St. Lawrence River for France.' },
        { year: '1608', event: 'Quebec founded by Samuel de Champlain.' },
        { year: '1867', event: 'Confederation forms first four provinces.' },
        { year: '1982', event: 'Canadian Constitution and Charter of Rights and Freedoms.' },
        { year: 'Present', event: 'Federal parliamentary democracy, bilingual, multicultural.' }
      ],
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1bpgmbBm9gYuOgGFO3v7DXqtcFlHaYR4aSw&s'
      ]
    },
    {
      title: 'Arts & Festivals',
      content: 'Music, performing arts, and community festivals.',
      description:
        'Canada has a lively music scene, renowned rock bands and solo artists, and government-supported festivals. Examples: Neil Young, Bryan Adams, Leonard Cohen, Joni Mitchell.',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAQgVzOQRgP23voB8RgdfqauoxtZIdPSL0RQ&s',
        'https://images.squarespace-cdn.com/content/v1/50e1b9c6e4b015296ce398f6/1587746330846-X1TQQ2ENNU7FVX8IR6MT/grandstand+show.jpeg'
      ]
    }
  ];

  // ----------------------------
  // Datos: Places
  // ----------------------------
  const placesData = [
    {
      title: 'Niagara Falls',
      img: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0d/a3/8b/5f/niagara-falls.jpg?w=900&h=-1&s=1',
      description:
        'Niagara Falls is one of the most famous natural wonders in the world, located on the border between Canada and the United States.',
      images: [
        'https://tnphotos.s3.ca-central-1.amazonaws.com/uploads/2017/11/Niagara-Falls-Illumination-and-Fireworks-e1708469709625.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXJfjqr5tr1GyzzwVGU1_kvNmoO6btfJJLlw&s',
        'https://vagrantsoftheworld.com/wp-content/uploads/2020/07/American-Falls-Niagara-in-winter.jpg'
      ]
    },
    {
      title: 'Banff National Park',
      img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf3JoubbsPdIiIyv1aV8ehDF9K0kzG0xR1Tw&s',
      description:
        'Banff National Park, in Alberta, is the first national park of Canada and part of the Rocky Mountains.',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNtpgOGcvNkYh0CGxvMSrHWtcNH62sUvvSAA&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf3JoubbsPdIiIyv1aV8ehDF9K0kzG0xR1Tw&s',
        'https://www.todocanada.ca/wp-content/uploads/banff-Vermilion-lakes.jpeg'
      ]
    },
    {
      title: 'Jasper National Park',
      img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLNqcp3oRs-tmjDWGjzIpvGT2Tf44apybudg&s',
      description:
        'Jasper National Park is the largest park in the Canadian Rockies, known for glaciers, rivers, waterfalls, and dark-sky preserves.',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_pM-R2D_QJhPyNLy1LXeZE83zOFeEKaRxtw&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmkS134WpM0XwMe2vP-t5i87IKBQn8kAw-Xw&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROGEqbPkQqPe9yWGR-zYMD00Hrh8hgxBEMrg&s'
      ]
    },
    {
      title: 'Bay of Fundy',
      img: 'https://www.bayoffundy.com/assets/walking-ocean-floor.jpg',
      description: 'The Bay of Fundy is known for having the highest tides in the world.',
      images: [
        'https://imageio.forbes.com/specials-images/imageserve/678998f4e4255496a03693fb/Bay-of-Fundy-Flower-Pot/0x0.jpg?format=jpg&width=960',
        'https://s3.amazonaws.com/iexplore_web/images/assets/000/001/822/original/Rochers_Hopewell_Rocks_at_night.jpg?1436889244',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgCUReh0iDuK55GOpO8M0EtDtoV6D45G7xpQ&s'
      ]
    },
    {
      title: 'Northern Lights',
      img: 'https://www.cnet.com/a/img/resize/cb2b9a619e78650b6a298f10bf144316b88e6ad4/hub/2025/03/04/b51f63e4-a1fb-4355-abbc-07ffcd78ed44/aurora-borealis-gettyimages-1835012818.jpg?auto=webp&fit=crop&height=675&width=1200',
      description:
        "The Aurora Borealis can be seen in Canada’s northern regions like Yukon, Nunavut, and Northwest Territories.",
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJ2oxWtXGB3Qs8JaeVvGYNZPN_34uLTOJn_A&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1-kvvxhxp6g_PpEo73xssLoXRaESUGBY29Q&s',
        'https://gti.images.tshiftcdn.com/1243967/x/0/reykjanes-sea-cliff-northern-lights-winter-2019.jpg?crop=1.91%3A1&width=1200&fit=crop'
      ]
    },
    {
      title: 'Toronto',
      img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2zjjfaGH1sy0yNozYmLIMBp3s7F-P1clhvA&s',
      description:
        'Toronto is Canada’s largest city, famous for the CN Tower, multicultural neighborhoods, art, music, and sports.',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlFddBURsc2dgc3SFiUUtmrpDLNo2qAxnwuA&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSRbZVajRZM2nN40SYakceKuQDK3ECyQo7dw&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXsXymei5QhIXN97-wwNiPjSuNfdeaudCTkg&s'
      ]
    }
  ];

  // ----------------------------
  // Funciones
  // ----------------------------
  const changeSide = (name) => {
    setSide(name);
    setSelectedPlace(null);
    setSelectedFact(null);
  };

  // ----------------------------
  // Render
  // ----------------------------
  return (
    <>
      <BackgroundEffects />

      {/* HEADER */}
      <header>
        <div className="logo-nav">
          <img
            src="https://paisesdelmundo.org/wp-content/uploads/2019/10/imagenes-de-bandera-de-canada.jpg"
            alt="Bandera de Canadá"
          />
          <h1>Canada</h1>
          <h2 className={side === 'intro' ? 'active' : ''} onClick={() => changeSide('intro')}>Intro</h2>
          <h2 className={side === 'facts' ? 'active' : ''} onClick={() => changeSide('facts')}>Facts</h2>
          <h2 className={side === 'places' ? 'active' : ''} onClick={() => changeSide('places')}>Places</h2>
          <h2 className={side === 'game' ? 'active' : ''} onClick={() => changeSide('game')}>Game</h2>
        </div>
      </header>

      {side === 'intro' && (
        <div className="principal">
          <div className="intro-container">
            <h1>Bienvenido a Canadá</h1>
            <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkZuweDRuNEBeoh5AYOkKqZMnOgDwF7INrSQ&s" alt="Canadá" />
          </div>
        </div>
      )}

      {/* FACTS LIST */}
      {side === 'facts' && !selectedFact && (
        <main className="principal">
          <div className="facts-container">
            {factsData.map((fact, index) => (
              <div key={index} className="fact-card" onClick={() => setSelectedFact(fact)}>
                <h2>{fact.title}</h2>
                {fact.content.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            ))}
          </div>
        </main>
      )}

      {/* FACT DETAIL */}
      {selectedFact && (
        <main className="principal place-detail">
          <button onClick={() => setSelectedFact(null)}>⬅ Back</button>
          <h1>{selectedFact.title}</h1>

          {selectedFact.title === 'History Timeline' ? (
            <div className="timeline-container">
              {selectedFact.description.map((item, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="timeline-circle"></div>
                  <div className="timeline-content">
                    <div className="timeline-year">{item.year}</div>
                    <div className="timeline-event">{item.event}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : selectedFact.title === 'Famous People' ? (
            <ul className="fact-list">
              {selectedFact.description.trim().split('\n').map((line, idx) => (
                <li key={idx}>{line.replace('-', '').trim()}</li>
              ))}
            </ul>
          ) : (
            <p>{selectedFact.description}</p>
          )}

          {selectedFact.images && (
            <div className="gallery">
              {selectedFact.images.map((img, idx) => (
                <img key={idx} src={img} alt={`${selectedFact.title} ${idx}`} />
              ))}
            </div>
          )}
        </main>
      )}

      {/* PLACES LIST */}
      {side === 'places' && !selectedPlace && !selectedFact && (
        <main className="principal">
          <div className="places-container">
            {placesData.map((place, index) => (
              <div key={index} className="place-card" onClick={() => setSelectedPlace(place)}>
                <img src={place.img} alt={place.title} />
                <h3>{place.title}</h3>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* PLACE DETAIL */}
      {selectedPlace && (
        <main className="principal place-detail">
          <button onClick={() => setSelectedPlace(null)}>⬅ Back</button>
          <h1>{selectedPlace.title}</h1>
          <p>{selectedPlace.description}</p>
          <div className="gallery">
            {selectedPlace.images.map((img, idx) => (
              <img key={idx} src={img} alt={`${selectedPlace.title} ${idx}`} />
            ))}
          </div>
        </main>
      )}

      {/* GAME */}
      {side === 'game' && (
        <main className="principal">
          <Pasapalabra onBack={() => changeSide('intro')} />
        </main>
      )}
    </>
  );
}

export default App;
