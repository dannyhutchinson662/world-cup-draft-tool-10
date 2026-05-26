import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Users,
  Plus,
  Undo2,
  Download,
  ClipboardList,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";

const PICK_TIMER_SECONDS = 120;

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

const FIREBASE_ENABLED = Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId);
const FIRESTORE_DB = FIREBASE_ENABLED ? getFirestore(initializeApp(firebaseConfig)) : null;

const COMPETITION_LOGO_SRC = "/fantasy-cup-logo.png";
const DEFAULT_MANAGERS = Array.from({ length: 20 }, (_, index) => `Manager ${index + 1}`);
const PLAYER_CSV = `1|Elite|Kylian Mbappé|France|Attacker
2|Elite|Cristiano Ronaldo|Portugal|Attacker
3|Elite|Ousmane Dembélé|France|Attacker
4|Elite|Luis Díaz|Colombia|Attacker
5|Elite|Rúben Dias|Portugal|Defender
6|Elite|Martin Ødegaard|Norway|Midfielder
7|Elite|Federico Valverde|Uruguay|Midfielder
8|Strong|Alexander Isak|Sweden|Attacker
9|Elite|Joshua Kimmich|Germany|Midfielder
10|Elite|Aymeric Laporte|Spain|Defender
11|Strong|Brahim Díaz|Morocco|Attacker
12|Elite|Frenkie de Jong|Netherlands|Midfielder
13|Strong|Lisandro Martinez|Argentina|Defender
14|Strong|Bruno Guimarães|Brazil|Midfielder
15|Elite|Jordan Pickford|England|Goalkeeper
16|Elite|João Neves|Portugal|Midfielder
17|Strong|Nico O’Reilly|England|Defender
18|Elite|Manuel Neur|Germany|Goalkeeper
19|Strong|Gonçalo Inácio|Portugal|Defender
20|Strong|Elliot Anderson|England|Midfielder
21|Strong|Jules Kounde|France|Defender
22|Strong|Tijjani Reijnders|Netherlands|Midfielder
23|Strong|Aleksandar Pavlović|Germany|Midfielder
24|Strong|Bart Verbruggen|Netherlands|Goalkeeper
25|Elite|Matheus Nunes|Portugal|Defender
26|Strong|Breel Embolo|Switzerland|Attacker
27|Strong|Thiago Almada|Argentina|Attacker
28|Strong|Theo Hernández|France|Defender
29|Good|Nathaniel Brown|Germany|Defender
30|Good|Alex Sandro|Brazil|Defender
31|Strong|Kim Min-jae|South Korea|Defender
32|Strong|Raúl Jiménez|Mexico|Attacker
33|Strong|Granit Xhaka|Switzerland|Midfielder
34|Good|Hiroki Ito|Japan|Defender
35|Good|Riyad Mahrez|Algeria|Attacker
36|Good|Yassine Bounou|Morocco|Goalkeeper
37|Good|Pedro Neto|Portugal|Attacker
38|Strong|Omar Marmoush|Egypt|Attacker
39|Good|Remo Freuler|Switzerland|Midfielder
40|Good|John McGinn|Scotland|Midfielder
41|Good|Ngolo Kante|France|Midfielder
42|Good|Daichi Kamada|Japan|Midfielder
43|Good|Giorgian De Arrascaeta|Uruguay|Midfielder
44|Good|William Pacho|Ecuador|Defender
45|Good|Maxi Araújo|Uruguay|Attacker
46|Good|Dávinson Sánchez|Colombia|Defender
47|Good|Francisco Conceição|Portugal|Attacker
48|Good|Ritsu Doan|Japan|Attacker
49|Good|Sergiño Dest|USA|Defender
50|Good|Marcel Sabitzer|Austria|Midfielder
51|Good|Noussair Mazraoui|Morocco|Defender
52|Good|Barış Alper Yılmaz|Türkiye|Attacker
53|Good|Nico Williams|Spain|Attacker
54|Good|Ryan Gravenberch|Netherlands|Midfielder
55|Good|Martín Zubimendi|Spain|Midfielder
56|Good|Ferran Torres|Spain|Attacker
57|Good|Orjan Nyland|Norway|Goalkeeper
58|Good|Ko Itakura|Japan|Defender
59|Good|Christoph Baumgartner|Austria|Midfielder
60|Good|Chadi Riad|Morocco|Defender
61|Good|Pau Cubarsí|Spain|Defender
62|Good|Jefferson Lerma|Colombia|Defender
63|Good|Ricardo Rodríguez|Switzerland|Defender
64|Good|Guillermo Varela|Uruguay|Defender
65|Good|Julian Ryerson|Norway|Defender
66|Good|Teun Koopmeiners|Netherlands|Midfielder
67|Okay|Charles De Ketelaere|Belgium|Attacker
68|Good|Edin Džeko|Bosnia and Herzegovina|Attacker
69|Good|Saïd Benrahma|Algeria|Attacker
70|Okay|Enner Valencia|Ecuador|Attacker
71|Good|Jamie Leweling|Germany|Attacker
72|Strong|Édouard Mendy|Senegal|Goalkeeper
73|Okay|Hugo Larsson|Sweden|Midfielder
74|Okay|Yuito Suzuki|Japan|Defender
75|Okay|Tomáš Souček|Czechia|Midfielder
76|Okay|Miguel Almiron|Paraguay|Attacker
77|Okay|Zion Suzuki|Japan|Goalkeeper
78|Okay|Leo Østigård|Norway|Defender
79|Okay|Luiz Henrique|Brazil|Attacker
80|Okay|Xavier Schlager|Austria|Midfielder
81|Okay|Guela Doué|Ivory Coast|Defender
82|Okay|Takehiro Tomiyasu|Japan|Defender
83|Okay|Juan Fernando Quintero|Colombia|Midfielder
84|Okay|Romano Schmid|Austria|Midfielder
85|Okay|Pape Matar Sarr|Senegal|Midfielder
86|Okay|Nico Elvedi|Switzerland|Defender
87|Okay|Victor Nilsson Lindelöf|Sweden|Defender
88|Okay|Florian Grillitsch|Austria|Midfielder
89|Okay|Ladislav Krejčí|Czechia|Defender
90|Good|Jonathan Tah|Germany|Defender
91|Good|Fredrik Aursnes|Norway|Midfielder
92|Okay|Ismaël Koné|Canada|Midfielder
93|Okay|Konrad Laimer|Austria|Midfielder
94|Okay|Matej Kovář|Czechia|Goalkeeper
95|Okay|Wataru Endo|Japan|Midfielder
96|Okay|Ryan Christie|Scotland|Midfielder
97|Okay|Kalidou Koulibaly|Senegal|Defender
98|Okay|Iliman Ndiaye|Senegal|Attacker
99|Okay|Noah Okafor|Switzerland|Attacker
100|Okay|Malik Tillman|USA|Midfielder
101|Okay|Wesley|Brazil|Defender
102|Okay|Andy Robertson|Scotland|Defender
103|Okay|Patrick Berg|Norway|Midfielder
104|Okay|Timothy Castagne|Belgium|Defender
105|Okay|Marwan Attia|Egypt|Midfielder
106|Okay|Kaishu Sano|Japan|Midfielder
107|Okay|Nico Schlotterbeck|Germany|Defender
108|Okay|Neil El Aynaoui|Morocco|Midfielder
109|Okay|Gio Reyna|USA|Attacker
110|Okay|David Ospina|Colombia|Goalkeeper
111|Okay|Philipp Lienhart|Austria|Defender
112|Okay|Axel Witsel|Belgium|Midfielder
113|Good|Marcus Thuram|France|Midfielder
114|Okay|Gabriel Martinelli|Brazil|Attacker
115|Okay|Ismail Jakobs|Senegal|Defender
116|Okay|Warren Zaire Emery|France|Midfielder
117|Okay|César Montes|Mexico|Defender
118|Okay|Jean Philippe Mateta|France|Attacker
119|Okay|Orkun Kökçü|Turkey|Midfielder
120|Okay|Kevin Castaño|Colombia|Midfielder
121|Okay|Hannibal Mejbri|Tunisia|Midfielder
122|Okay|Kerem Aktürkoğlu|Turkey|Attacker
123|Okay|Leonardo Campana|Ecuador|Attacker
124|Okay|Nikola Katić|Bosnia and Herzegovina|Defender
125|Okay|Koki Ogawa|Japan|Attacker
126|Okay|Gue-sung Cho|South Korea|Attacker
127|Okay|Kevin Rodríguez|Ecuador|Attacker
128|Okay|Dejan Kulusevski|Sweden|Attacker
129|Okay|Ruben Vargas|Switzerland|Attacker
130|Okay|Luis Romo|Mexico|Midfielder
131|Good|Ollie Watkins|England|Attacker
132|Good|Marcos Llorente|Spain|Defender
133|Okay|Yu-min Cho|South Korea|Defender
134|Okay|Dongg-yeong Lee|South Korea|Midfielder
135|Okay|Henry Heroki Mochizuki|Japan|Defender
136|Okay|Tsuyoshi Watanabe|Japan|Defender
137|Good|Neymar|Brazil|Midfielder
138|Okay|Hamdy Fathy|Egypt|Midfielder
139|Okay|Yuki Soma|Japan|Midfielder
140|Okay|Joseph Paintsil|Ghana|Attacker
141|Okay|Pedro Vite|Ecuador|Midfielder
142|Okay|Roozbeh Cheshmi|Iran|Defender
143|Okay|Marcos Acuna|Argentina|Defender
144|Okay|Kim Moon-hwan|South Korea|Defender
145|Good|Gavi|Spain|Midfielder
146|Okay|Jordan Henderson|England|Midfielder
147|Okay|Pavel Šulc|Czechia|Midfielder
148|Okay|Igor Thiago|Brazil|Attacker
149|Okay|Ao Tanaka|Japan|Midfielder
150|Okay|Anis Hadj Moussa|Algeria|Attacker
151|Okay|Patrik Schick|Czechia|Defender
152|Okay|Jacob Shaffelburg|Canada|Attacker
153|Okay|Tino Livramento|England|Defender
154|Okay|Dodi Lukebakio|Belgium|Attacker
155|Okay|Santiago Giménez|Mexico|Attacker
156|Okay|Billy Gilmour|Scotlland|Midfielder
157|Okay|Malick Thiaw|Germany|Defender
158|Okay|Rayan|Brazil|Attacker
159|Okay|Keiran Tierney|Scotland|Defender
160|Okay|Lucas Hernandez|France|Defender
161|Okay|Eldor Shomurodov|Uzbekistan|Attacker
162|Good|Rayan Cherki|France|Attacker
163|Good|Alejandro Grimaldo|Spain|Defender
164|Okay|Noni Madueke|England|Attacker
165|Okay|Yan Valery|Tunisia|Defender
166|Okay|Kobbie Mainoo|England|Midfielder
167|Okay|Aaron Hickey|Scotland|Defender
168|Okay|Danilo|Brazil|Defender
169|Okay|Oston Urunov|Uzbekistan|Attacker
170|Okay|Mohamed Ali Ben Romdhane|Tunisia|Midfielder
171|Okay|Çağlar Söyüncü|Türkiye|Defender
172|Okay|Osama Faisal|Egypt|Attacker
173|Okay|Ricardo Pepi|United States|Attacker
174|Okay|Krépin Diatta|Senegal|Defender
175|Below Average|Mohamed Lasheen|Egypt|Midfielder
176|Below Average|Yasin Ayari|Sweden|Midfielder
177|Okay|Mattias Svanberg|Sweden|Midfielder
178|Good|Ederson|Brazil|Goalkeeper
179|Okay|Nahitan Nández|Uruguay|Midfielder
180|Below Average|El Hadji Malick Diouf|Senegal|Defender
181|Okay|Patrick Berg|Norway|Midfielder
182|Below Average|Mohamed Hany|Egypt|Defender
183|Okay|Malo Gusto|France|Defender
184|Below Average|Denis Zakaria|Switzerland|Midfielder
185|Good|Fabian Rieder|Switzerland|Midfielder
186|Okay|Marin Pongračić|Croatia|Defender
187|Okay|Guela Doué|Ivory Coast|Defender
188|Okay|Maghnes Akliouche|France|Attacker
189|Below Average|Benjamin Asare|Ghana|Goalkeeper
190|Below Average|Jerome Opoku|Ghana|Defender
191|Below Average|Kristian Thorstvedt|Norway|Midfielder
192|Below Average|Nicolas Pépé|Ivory Coast|Attacker
193|Below Average|Ivan Toney|England|Attacker
194|Okay|Djed Spence|England|Defender
195|Okay|Fredrik Aursnes|Norway|Midfielder
196|Good|Oliver Baumann|Germany|Goalkeeper
197|Okay|Tomás Araújo|Portugal|Defender
198|Okay|İrfan Can Kahveci|Türkiye|Attacker
199|OKay|Félix Torres|Paraguay|Defender
200|Below Average|Jarell Quansah|England|Defender
201|Below Average|Nikola Vasilj|Bosnia and Herzegovina|Goalkeeper
202|Below Average|Mbekezeli Mbokazi|South Africa|Defender
203|Strong|David Raya|Spain|Goalkeeper
204|Below Average|Bassam Al-Rawi|Qatar|Defender
205|Below Average|Jayden Adams|South Africa|Midfielder
206|Below Average|David Jurásek|Czechia|Defender
207|Below Average|Robin Hranáč|Czechia|Defender
208|Below Average|Jassim Gaber|Qatar|Midfielder
209|Below Average|Yusuf Abdurisag|Qatar|Attacker
210|Below Average|Relebohile Mofokeng|South Africa|Attacker
211|Below Average|Themba Zwane|South Africa|Midfielder
212|Below Average|Gedeon Kalulu|Congo|Defender
213|Below Average|Ibrahim Maza|Algeria|Attacker
214|Below Average|Mohammad Ghorbani|Iran|Midfielder
215|Below Average|Mehdi Ghaedi|Iran|Attacker
216|Okay|Borja Iglesias|Spain|Forward
217|Below Average|Hossam Abdelmaguid|Egypt|Defender
218|Below Average|Osama Rashid|Iraq|Midfielder`;

function Card({ className = "", children }) {
  return <div className={`rounded-2xl border ${className}`}>{children}</div>;
}
function CardContent({ className = "", children }) {
  return <div className={className}>{children}</div>;
}
function Button({ className = "", variant = "default", disabled, children, ...props }) {
  const base = "inline-flex items-center justify-center font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const tone = variant === "secondary" ? "bg-slate-100 text-slate-800 hover:bg-slate-200" : "bg-slate-900 text-white hover:bg-slate-700";
  return <button className={`${base} ${tone} ${className}`} disabled={disabled} {...props}>{children}</button>;
}
function ratingLabel(rating) {
  if (typeof rating === "string") return rating === "OKay" ? "Okay" : rating;
  return { 1: "Elite", 2: "Strong", 3: "Good", 4: "Okay", 5: "Below Average" }[rating] || "Unrated";
}
const STARTER_PLAYERS = PLAYER_CSV.trim().split("\n").map((line, index) => {
  const [rank, rating, name, country, position] = line.split("|").map((value) => value.trim());
  return { id: index + 1, rank: Number(rank), rating, name, country, position };
}).filter((player) => player.rank && player.name && player.country && player.position && player.rating);
const positions = ["All", "Goalkeeper", "Defender", "Midfielder", "Attacker", "Forward"];
const countries = ["All", ...Array.from(new Set(STARTER_PLAYERS.map((player) => player.country))).sort()];
const preferredCategories = ["Elite", "Strong", "Good", "Okay", "Below Average", "Very Good"];
const categories = ["All", ...preferredCategories.filter((category) => STARTER_PLAYERS.some((player) => ratingLabel(player.rating) === category))];

function formatDraftTimer(totalSeconds) {
  const safeSeconds = Math.max(0, Number(totalSeconds || 0));
  return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, "0")}`;
}
function getInitialRoomId() {
  if (typeof window === "undefined") return "draft-night";
  const params = new URLSearchParams(window.location.search);
  const existingRoom = params.get("room");
  if (existingRoom) return existingRoom;
  const generatedRoom = `draft-${Math.random().toString(36).slice(2, 8)}`;
  params.set("room", generatedRoom);
  window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  return generatedRoom;
}
function getInitialViewerMode() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("view") === "1";
}
function buildDraftUrl(roomId, viewer = false) {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  url.searchParams.set("room", roomId);
  if (viewer) url.searchParams.set("view", "1");
  else url.searchParams.delete("view");
  return url.toString();
}
function getPickTeamIndex(pickNumber, managerCount, snake = true) {
  const zeroPick = pickNumber - 1;
  const round = Math.floor(zeroPick / managerCount);
  const positionInRound = zeroPick % managerCount;
  if (!snake || round % 2 === 0) return positionInRound;
  return managerCount - 1 - positionInRound;
}
function getBoardPickNumber(round, managerIndex, managerCount, snake = true) {
  if (snake && round % 2 === 0) return (round - 1) * managerCount + (managerCount - managerIndex);
  return (round - 1) * managerCount + managerIndex + 1;
}
function normalisePosition(position) { return position === "Forward" ? "Attacker" : position; }
function positionBadge(position) { return { Goalkeeper: "GK", Defender: "DEF", Midfielder: "MID", Attacker: "ATT", Forward: "ATT" }[position] || position; }
function positionColour(position) {
  return {
    Attacker: "bg-green-600 text-white border-green-700",
    Defender: "bg-red-600 text-white border-red-700",
    Midfielder: "bg-orange-500 text-white border-orange-600",
    Goalkeeper: "bg-purple-600 text-white border-purple-700",
  }[normalisePosition(position)] || "bg-slate-200 text-slate-800 border-slate-300";
}
function positionCardColour(position) {
  return {
    Attacker: "border-green-400 bg-green-50 hover:bg-green-100",
    Defender: "border-red-400 bg-red-50 hover:bg-red-100",
    Midfielder: "border-orange-400 bg-orange-50 hover:bg-orange-100",
    Goalkeeper: "border-purple-400 bg-purple-50 hover:bg-purple-100",
  }[normalisePosition(position)] || "border-slate-300 bg-white hover:bg-slate-50";
}
function positionTextColour(position) {
  return { Attacker: "text-green-700", Defender: "text-red-700", Midfielder: "text-orange-600", Goalkeeper: "text-purple-700" }[normalisePosition(position)] || "text-slate-950";
}
function countryFlagCode(country) {
  return {
    Algeria: "dz", Argentina: "ar", Austria: "at", Belgium: "be", "Bosnia and Herzegovina": "ba", Brazil: "br", Canada: "ca", Colombia: "co", Congo: "cg", Croatia: "hr", Czechia: "cz", Ecuador: "ec", Egypt: "eg", England: "gb-eng", France: "fr", Germany: "de", Ghana: "gh", Iran: "ir", Iraq: "iq", "Ivory Coast": "ci", Japan: "jp", Mexico: "mx", Morocco: "ma", Netherlands: "nl", Norway: "no", Paraguay: "py", Portugal: "pt", Qatar: "qa", Scotland: "gb-sct", Scotlland: "gb-sct", Senegal: "sn", "South Africa": "za", "South Korea": "kr", Spain: "es", Sweden: "se", Switzerland: "ch", Tunisia: "tn", Turkey: "tr", Türkiye: "tr", Uruguay: "uy", Uzbekistan: "uz", USA: "us", "United States": "us",
  }[country] || "xx";
}
function CountryFlag({ country, className = "h-4 w-6" }) {
  const code = countryFlagCode(country);
  const src = code === "xx" ? "" : `https://flagcdn.com/${code}.svg`;
  return src ? <img src={src} alt={`${country} flag`} title={`${country} flag`} className={`${className} inline-block rounded-[2px] object-cover shadow-sm ring-1 ring-black/10`} loading="lazy" /> : null;
}
function ratingBadgeColour(rating) {
  return {
    Elite: "bg-yellow-400 text-slate-950 border-yellow-600",
    Strong: "bg-purple-600 text-white border-purple-700",
    Good: "bg-green-600 text-white border-green-700",
    Okay: "bg-yellow-200 text-yellow-950 border-yellow-500",
    "Below Average": "bg-orange-500 text-white border-orange-600",
    "Very Good": "bg-blue-600 text-white border-blue-700",
  }[ratingLabel(rating)] || "bg-slate-200 text-slate-800 border-slate-300";
}
function runSelfTests() {
  console.assert(STARTER_PLAYERS.length === 218, "Expected exactly 218 valid imported players");
  console.assert(STARTER_PLAYERS[0].rank === 1, "First player should be ranked 1");
  console.assert(STARTER_PLAYERS[217].rank === 218, "Last imported player should keep rank 218");
  console.assert(STARTER_PLAYERS[0].name === "Kylian Mbappé", "Rank 1 should be Kylian Mbappé");
  console.assert(STARTER_PLAYERS[217].name === "Osama Rashid", "Rank 218 should be Osama Rashid");
  console.assert(!STARTER_PLAYERS.some((player, index) => player.rank !== index + 1), "Ranks should run consecutively 1 to 218");
  console.assert(ratingLabel("OKay") === "Okay", "OKay rating should display as Okay");
  console.assert(formatDraftTimer(120) === "2:00", "120 seconds should format as 2:00");
  console.assert(positionBadge("Forward") === "ATT", "Forward should display as ATT");
  console.assert(countryFlagCode("England") === "gb-eng", "England should use the St George's Cross flag code");
  console.assert(getPickTeamIndex(21, 20, true) === 19, "Pick 21 should snake back to manager index 19");
  console.assert(getBoardPickNumber(2, 0, 20, true) === 40, "Round 2 first column should show pick 40");
}
runSelfTests();

export default function WorldCupFantasyDraftTool() {
  const [managersText, setManagersText] = useState(DEFAULT_MANAGERS.join("\n"));
  const [rounds, setRounds] = useState(5);
  const [snakeDraft] = useState(true);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("All");
  const [country, setCountry] = useState("All");
  const [category, setCategory] = useState("All");
  const [drafted, setDrafted] = useState([]);
  const [customName, setCustomName] = useState("");
  const [customCountry, setCustomCountry] = useState("");
  const [customPosition, setCustomPosition] = useState("Attacker");
  const [players, setPlayers] = useState(STARTER_PLAYERS);
  const [fullscreenSection, setFullscreenSection] = useState(null);
  const [roomId, setRoomId] = useState(getInitialRoomId);
  const [viewerMode] = useState(getInitialViewerMode);
  const [syncStatus, setSyncStatus] = useState(FIREBASE_ENABLED ? "Connecting" : "Setup needed");
  const [pickStartedAt, setPickStartedAt] = useState(() => Date.now());
  const [timeRemaining, setTimeRemaining] = useState(PICK_TIMER_SECONDS);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [pausedRemainingSeconds, setPausedRemainingSeconds] = useState(PICK_TIMER_SECONDS);
  const [pickAnnouncement, setPickAnnouncement] = useState(null);
  const applyingRemoteUpdate = useRef(false);
  const hasLoadedRemoteRoom = useRef(false);
  const autoPickLock = useRef(false);
  const announcementTimeout = useRef(null);
  const lastSeenAnnouncementId = useRef(null);

  const managers = useMemo(() => managersText.split("\n").map((name) => name.trim()).filter(Boolean), [managersText]);
  const totalPicks = managers.length * Number(rounds || 0);
  const currentPick = drafted.length + 1;
  const isDraftComplete = totalPicks > 0 && drafted.length >= totalPicks;
  const currentTeamIndex = managers.length && !isDraftComplete ? getPickTeamIndex(currentPick, managers.length, snakeDraft) : -1;
  const currentTeam = managers[currentTeamIndex] || "Add teams";
  const draftedIds = useMemo(() => new Set(drafted.map((pick) => pick.player.id)), [drafted]);
  const availablePlayers = useMemo(() => players.filter((player) => !draftedIds.has(player.id)).sort((a, b) => a.rank - b.rank), [players, draftedIds]);
  const filteredPlayers = useMemo(() => availablePlayers
    .filter((player) => position === "All" || player.position === position || normalisePosition(player.position) === position)
    .filter((player) => country === "All" || player.country === country)
    .filter((player) => category === "All" || ratingLabel(player.rating) === category)
    .filter((player) => `${player.name} ${player.country} ${player.position} ${player.rank} ${ratingLabel(player.rating)}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.rank - b.rank), [availablePlayers, position, country, category, query]);
  const board = useMemo(() => {
    const rows = [];
    for (let round = 1; round <= Number(rounds || 0); round++) {
      const row = [];
      for (let managerIndex = 0; managerIndex < managers.length; managerIndex++) {
        const displayPickNumber = getBoardPickNumber(round, managerIndex, managers.length, snakeDraft);
        row.push({ round, displayPickNumber, manager: managers[managerIndex], managerIndex, pick: drafted.find((item) => item.pickNumber === displayPickNumber) });
      }
      rows.push(row);
    }
    return rows;
  }, [drafted, managers, rounds, snakeDraft]);

  const publishState = async (extra = {}) => {
    if (!FIRESTORE_DB || !roomId || viewerMode || !hasLoadedRemoteRoom.current || applyingRemoteUpdate.current) return;
    try {
      await setDoc(doc(FIRESTORE_DB, "worldCupFantasyDraftRooms", roomId), {
        roomId, managersText, rounds: Number(rounds || 0), drafted, players, pickStartedAt, isTimerPaused, pausedRemainingSeconds, updatedAt: serverTimestamp(), ...extra,
      }, { merge: true });
      setSyncStatus("Live");
    } catch (error) {
      console.error("Could not save draft room", error);
      setSyncStatus("Sync error");
    }
  };

  const showPickAnnouncement = (team, player, autoPicked = false, onClockTeam = "", publish = true) => {
    if (!team || !player) return;
    if (announcementTimeout.current) window.clearTimeout(announcementTimeout.current);
    const announcement = { id: `${Date.now()}-${player.id}`, team, player, autoPicked, onClockTeam };
    lastSeenAnnouncementId.current = announcement.id;
    setPickAnnouncement(announcement);
    announcementTimeout.current = window.setTimeout(() => setPickAnnouncement(null), 5000);
    if (publish) publishState({ lastAnnouncement: announcement });
  };

  useEffect(() => {
    if (!FIRESTORE_DB || !roomId) {
      setSyncStatus("Setup needed");
      return undefined;
    }
    setSyncStatus("Connecting");
    const unsubscribe = onSnapshot(doc(FIRESTORE_DB, "worldCupFantasyDraftRooms", roomId), (snapshot) => {
      hasLoadedRemoteRoom.current = true;
      if (!snapshot.exists()) {
        setSyncStatus("Live room ready");
        return;
      }
      const data = snapshot.data();
      applyingRemoteUpdate.current = true;
      if (typeof data.managersText === "string") setManagersText(data.managersText);
      if (typeof data.rounds === "number") setRounds(data.rounds);
      if (Array.isArray(data.drafted)) setDrafted(data.drafted);
      if (Array.isArray(data.players) && data.players.length) setPlayers(data.players);
      if (typeof data.pickStartedAt === "number") setPickStartedAt(data.pickStartedAt);
      if (typeof data.isTimerPaused === "boolean") setIsTimerPaused(data.isTimerPaused);
      if (typeof data.pausedRemainingSeconds === "number") setPausedRemainingSeconds(data.pausedRemainingSeconds);
      if (data.lastAnnouncement && data.lastAnnouncement.id !== lastSeenAnnouncementId.current) {
        lastSeenAnnouncementId.current = data.lastAnnouncement.id;
        if (announcementTimeout.current) window.clearTimeout(announcementTimeout.current);
        setPickAnnouncement(data.lastAnnouncement);
        announcementTimeout.current = window.setTimeout(() => setPickAnnouncement(null), 5000);
      }
      window.setTimeout(() => { applyingRemoteUpdate.current = false; }, 0);
      setSyncStatus("Live");
    }, (error) => {
      console.error("Realtime draft sync failed", error);
      setSyncStatus("Sync error");
    });
    return unsubscribe;
  }, [roomId]);

  useEffect(() => {
    if (!FIRESTORE_DB || viewerMode || !hasLoadedRemoteRoom.current || applyingRemoteUpdate.current) return undefined;
    const timeoutId = window.setTimeout(() => publishState(), 300);
    return () => window.clearTimeout(timeoutId);
  }, [managersText, rounds, drafted, players, pickStartedAt, isTimerPaused, pausedRemainingSeconds, viewerMode, roomId]);

  const startNextPickTimer = () => {
    autoPickLock.current = false;
    setIsTimerPaused(false);
    setPausedRemainingSeconds(PICK_TIMER_SECONDS);
    setPickStartedAt(Date.now());
  };
  const pauseTimer = () => {
    if (isDraftComplete || totalPicks === 0 || isTimerPaused) return;
    const remainingSeconds = Math.max(PICK_TIMER_SECONDS - Math.floor((Date.now() - pickStartedAt) / 1000), 0);
    setPausedRemainingSeconds(remainingSeconds);
    setTimeRemaining(remainingSeconds);
    setIsTimerPaused(true);
  };
  const resumeTimer = () => {
    if (isDraftComplete || totalPicks === 0 || !isTimerPaused) return;
    setPickStartedAt(Date.now() - (PICK_TIMER_SECONDS - pausedRemainingSeconds) * 1000);
    setIsTimerPaused(false);
  };
  const toggleTimerPause = () => {
    if (viewerMode) return;
    isTimerPaused ? resumeTimer() : pauseTimer();
  };
  const draftPlayer = (player) => {
    if (viewerMode || totalPicks === 0 || !managers.length) return;

    setDrafted((previous) => {
      if (previous.length >= totalPicks) return previous;
      if (previous.some((pick) => pick.player.id === player.id)) return previous;

      const madePickNumber = previous.length + 1;
      const pickingTeamIndex = getPickTeamIndex(madePickNumber, managers.length, snakeDraft);
      const pickingTeam = managers[pickingTeamIndex] || "Add teams";
      const nextPickNumber = madePickNumber + 1;
      const nextOnClockTeam = nextPickNumber <= totalPicks && managers.length
        ? managers[getPickTeamIndex(nextPickNumber, managers.length, snakeDraft)]
        : "Draft complete";

      showPickAnnouncement(pickingTeam, player, false, nextOnClockTeam);
      startNextPickTimer();

      return [...previous, { pickNumber: madePickNumber, team: pickingTeam, player }];
    });
  };
  const undoPick = () => { if (!viewerMode) { setDrafted((previous) => previous.slice(0, -1)); startNextPickTimer(); } };
  const resetDraft = () => { if (!viewerMode) { setDrafted([]); startNextPickTimer(); } };
  const addCustomPlayer = () => {
    if (viewerMode || !customName.trim()) return;
    setPlayers((previous) => [...previous, { id: Date.now(), name: customName.trim(), country: customCountry.trim() || "Unknown", position: customPosition, rank: Math.max(...previous.map((p) => p.rank), 0) + 1, rating: "Below Average" }]);
    setCustomName(""); setCustomCountry("");
  };

  useEffect(() => { autoPickLock.current = false; }, [drafted.length]);
  useEffect(() => {
    if (isDraftComplete || totalPicks === 0) { setTimeRemaining(0); return undefined; }
    if (isTimerPaused) { setTimeRemaining(pausedRemainingSeconds); return undefined; }
    const updateTimer = () => {
      const remainingSeconds = Math.max(PICK_TIMER_SECONDS - Math.floor((Date.now() - pickStartedAt) / 1000), 0);
      setTimeRemaining(remainingSeconds);
      if (remainingSeconds === 0 && !viewerMode && !autoPickLock.current) {
        autoPickLock.current = true;
        setDrafted((previous) => {
          if (previous.length >= totalPicks || !managers.length) return previous;
          const currentDraftedIds = new Set(previous.map((pick) => pick.player.id));
          const bestAvailablePlayer = players.filter((player) => !currentDraftedIds.has(player.id)).sort((a, b) => a.rank - b.rank)[0];
          if (!bestAvailablePlayer) return previous;
          const nextPickNumber = previous.length + 1;
          const nextTeam = managers[getPickTeamIndex(nextPickNumber, managers.length, snakeDraft)] || "Auto pick";
          const followingPickNumber = nextPickNumber + 1;
          const nextOnClockTeam = followingPickNumber <= totalPicks ? managers[getPickTeamIndex(followingPickNumber, managers.length, snakeDraft)] : "Draft complete";
          showPickAnnouncement(nextTeam, bestAvailablePlayer, true, nextOnClockTeam);
          return [...previous, { pickNumber: nextPickNumber, team: nextTeam, player: bestAvailablePlayer, autoPicked: true }];
        });
        setPickStartedAt(Date.now());
      }
    };
    updateTimer();
    const timerId = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(timerId);
  }, [pickStartedAt, viewerMode, isDraftComplete, totalPicks, managers, players, snakeDraft, isTimerPaused, pausedRemainingSeconds]);
  useEffect(() => () => { if (announcementTimeout.current) window.clearTimeout(announcementTimeout.current); }, []);

  const copyShareLink = async (viewer = true) => { try { await navigator.clipboard.writeText(buildDraftUrl(roomId, viewer)); } catch (error) { console.error(error); } };
  const changeRoomId = (newRoomId) => {
    const cleanedRoomId = newRoomId.trim().replace(/[^a-zA-Z0-9-_]/g, "-");
    setRoomId(cleanedRoomId);
    if (typeof window !== "undefined" && cleanedRoomId) {
      const url = new URL(window.location.href);
      url.searchParams.set("room", cleanedRoomId);
      if (viewerMode) url.searchParams.set("view", "1");
      window.history.replaceState({}, "", url.toString());
    }
  };
  const copyDraftSummary = async () => {
    const summary = drafted.map((pick) => `${pick.pickNumber}. ${pick.team}: ${pick.player.name} (${pick.player.country}, ${pick.player.position}, Rank ${pick.player.rank}, ${ratingLabel(pick.player.rating)})`).join("\n");
    try { await navigator.clipboard.writeText(summary || "No picks yet."); } catch (error) { console.error(error); }
  };
  const exportCsv = () => {
    const header = "Pick,Team,Player,Country,Position,Rank,Rating,Auto Picked";
    const rows = drafted.map((pick) => [pick.pickNumber, pick.team, pick.player.name, pick.player.country, pick.player.position, pick.player.rank, ratingLabel(pick.player.rating), pick.autoPicked ? "Yes" : "No"].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","));
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "world-cup-fantasy-draft.csv"; link.click(); URL.revokeObjectURL(url);
  };
  const renderSectionShell = (sectionName, children) => <div className={fullscreenSection === sectionName ? "fixed inset-0 z-50 overflow-auto bg-[#f6f2e8] p-3" : ""}>{children}</div>;
  const renderFullscreenButton = (sectionName) => (
    <Button onClick={() => setFullscreenSection(fullscreenSection === sectionName ? null : sectionName)} variant="secondary" className="h-7 rounded-xl px-2 text-[10px]">
      {fullscreenSection === sectionName ? <Minimize2 className="mr-1 h-3 w-3" /> : <Maximize2 className="mr-1 h-3 w-3" />}
      {fullscreenSection === sectionName ? "Exit" : "Fullscreen"}
    </Button>
  );

  return (
    <div className="min-h-screen bg-[#f6f2e8] p-2 text-slate-900 md:p-3">
      {pickAnnouncement && (
        <motion.div key={pickAnnouncement.id} initial={{ opacity: 0, x: "-50%", y: -20, scale: 0.96 }} animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }} exit={{ opacity: 0, x: "-50%", y: -20, scale: 0.96 }} transition={{ duration: 0.25 }} className="fixed left-1/2 top-4 z-[60] w-[min(94vw,920px)] rounded-3xl border-2 border-yellow-500 bg-white p-4 text-center shadow-2xl ring-4 ring-yellow-300/60 sm:top-6 sm:p-5">
          <button type="button" onClick={() => { if (announcementTimeout.current) window.clearTimeout(announcementTimeout.current); setPickAnnouncement(null); }} className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900" aria-label="Close pick announcement"><X className="h-4 w-4" /></button>
          <div className="text-xs font-black uppercase tracking-[0.3em] text-yellow-700">{pickAnnouncement.autoPicked ? "Auto pick" : "Pick confirmed"}</div>
          <div className="mt-2 overflow-hidden text-ellipsis whitespace-nowrap px-8 text-lg font-black leading-tight text-slate-950 sm:px-10 sm:text-2xl md:text-4xl"><span>{pickAnnouncement.team} selects </span><span className={positionTextColour(pickAnnouncement.player.position)}>{pickAnnouncement.player.name}</span></div>
          <div className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-slate-700 md:text-base"><span className={`rounded-full border px-3 py-1 text-xs font-black ${positionColour(pickAnnouncement.player.position)}`}>{positionBadge(pickAnnouncement.player.position)}</span><span>{normalisePosition(pickAnnouncement.player.position)}</span><span>•</span><CountryFlag country={pickAnnouncement.player.country} className="h-5 w-7" /><span>{pickAnnouncement.player.country}</span></div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">On the clock - {pickAnnouncement.onClockTeam || "Next player"}</div>
        </motion.div>
      )}
      <div className={viewerMode ? "mx-auto max-w-[1100px] space-y-2" : "mx-auto max-w-[1800px] space-y-3"}>
        <div className={viewerMode ? "rounded-2xl bg-white p-2 shadow-xl ring-1 ring-amber-200 sm:p-3" : "rounded-2xl bg-white p-4 shadow-xl ring-1 ring-amber-200"}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4"><img src={COMPETITION_LOGO_SRC} alt="Panini Fantasy World Cup logo" className={viewerMode ? "h-14 w-14 rounded-xl bg-white object-contain p-1 shadow-md ring-1 ring-amber-200 sm:h-16 sm:w-16" : "h-20 w-20 rounded-xl bg-white object-contain p-1 shadow-md ring-1 ring-amber-200"} /><div><div className="mb-1 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500"><Trophy className="h-3 w-3" /> World Cup Fantasy Draft</div><h1 className={viewerMode ? "text-lg font-bold tracking-tight text-slate-900 sm:text-xl" : "text-xl font-bold tracking-tight text-slate-900 md:text-2xl"}>Live Snake Draft Board</h1><p className={viewerMode ? "mt-0.5 text-[11px] font-medium text-slate-600" : "mt-1 text-xs font-medium text-slate-600"}>Panini Fantasy World Cup draft night</p></div></div>
            <div className={viewerMode ? "grid grid-cols-4 gap-1 text-center text-[10px]" : "grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4"}>
              <div className="rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-200"><div className="text-[10px] uppercase tracking-widest text-slate-500">On clock</div><div className="font-bold text-slate-900">{isDraftComplete ? "Complete" : currentTeam}</div></div>
              <div className="rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-200"><div className="text-[10px] uppercase tracking-widest text-slate-500">Timer</div><div className={`font-bold ${isTimerPaused ? "text-slate-500" : timeRemaining <= 15 && !isDraftComplete ? "text-red-600" : "text-amber-700"}`}>{isDraftComplete ? "Done" : `${formatDraftTimer(timeRemaining)}${isTimerPaused ? " paused" : ""}`}</div></div>
              <div className="rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-200"><div className="text-[10px] uppercase tracking-widest text-slate-500">Pick</div><div className="font-bold text-slate-900">{Math.min(currentPick, totalPicks || 1)} / {totalPicks || 0}</div></div>
              <div className="rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-200"><div className="text-[10px] uppercase tracking-widest text-slate-500">Status</div><div className="font-bold text-slate-900">{viewerMode ? "Viewer" : syncStatus}</div></div>
            </div>
          </div>
        </div>
        {renderSectionShell("board", <Card className="border-amber-200 bg-white text-slate-900 shadow-xl"><CardContent className="p-2"><div className="mb-2 flex items-center justify-between gap-3 px-1"><div><h2 className="text-sm font-bold">Draft board</h2><p className="text-xs text-slate-500">{drafted.length} of {totalPicks || 0} picks made. Round 2 reverses the order, then alternates each round.</p></div><div className="flex items-center gap-2 text-[10px]"><div className="hidden gap-2 md:flex"><span className="rounded-full border border-green-700 bg-green-600 px-2 py-1 text-white">ATT</span><span className="rounded-full border border-orange-600 bg-orange-500 px-2 py-1 text-white">MID</span><span className="rounded-full border border-red-700 bg-red-600 px-2 py-1 text-white">DEF</span><span className="rounded-full border border-purple-700 bg-purple-600 px-2 py-1 text-white">GK</span></div>{renderFullscreenButton("board")}</div></div><div className="overflow-x-auto"><table className={viewerMode ? "w-full min-w-[980px] border-separate border-spacing-0.5" : "w-full min-w-[1600px] border-separate border-spacing-1"}><thead><tr><th className="w-12 text-left text-[9px] uppercase tracking-widest text-slate-500">Rnd</th>{managers.map((manager, managerIndex) => { const isOnClockColumn = managerIndex === currentTeamIndex && !isDraftComplete; return <th key={`${manager}-${managerIndex}`} className={`rounded-lg p-1.5 text-left text-[10px] font-semibold ${isOnClockColumn ? "bg-yellow-400 text-slate-950 ring-2 ring-yellow-500" : "bg-amber-50 text-slate-700"}`}>{manager}</th>; })}</tr></thead><tbody>{board.map((roundRow, roundIndex) => <tr key={roundIndex}><td className="rounded-lg bg-amber-50 p-1.5 text-xs font-semibold text-slate-900">{roundIndex + 1}</td>{roundRow.map((slot) => { const isOnClockCell = slot.managerIndex === currentTeamIndex && !isDraftComplete; const cellClass = isOnClockCell ? "border-yellow-500 bg-yellow-200 ring-2 ring-yellow-400" : slot.pick ? positionCardColour(slot.pick.player.position) : "border-amber-200 bg-white"; return <td key={slot.displayPickNumber} className={`h-16 w-20 rounded-lg border p-1.5 align-top ${cellClass}`}><div className="mb-1 text-[9px] text-slate-500">#{slot.displayPickNumber}</div>{slot.pick ? <div><div className="truncate text-[11px] font-semibold leading-tight text-slate-900" title={slot.pick.player.name}>{slot.pick.player.name}</div><div className="mt-0.5 flex items-center gap-1"><span className={`rounded-full border px-1 py-0.5 text-[8px] font-bold ${positionColour(slot.pick.player.position)}`}>{positionBadge(slot.pick.player.position)}</span><CountryFlag country={slot.pick.player.country} className="h-3 w-5" /><span className="truncate text-[9px] text-slate-700">{slot.pick.player.country}</span></div></div> : <div className="text-[10px] text-slate-400">Empty</div>}</td>; })}</tr>)}</tbody></table></div></CardContent></Card>)}
        <div className={viewerMode ? "grid gap-2" : "grid gap-3 lg:grid-cols-[280px_1fr]"}>
          <div className={viewerMode ? "hidden" : "space-y-3"}>
            <Card className="border-amber-200 bg-white text-slate-900 shadow-xl"><CardContent className="space-y-2 p-3"><div className="flex items-center justify-between gap-2"><div className="text-sm font-semibold">Live room</div><span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] uppercase tracking-widest text-slate-700">{FIREBASE_ENABLED ? syncStatus : "Setup needed"}</span></div><label className="block text-xs font-medium text-slate-700">Room ID</label><input value={roomId} onChange={(event) => changeRoomId(event.target.value)} disabled={viewerMode} className="w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60" /><div className="grid grid-cols-2 gap-2"><Button onClick={() => copyShareLink(true)} className="h-8 rounded-xl text-xs">Copy viewer link</Button><Button onClick={() => copyShareLink(false)} variant="secondary" className="h-8 rounded-xl text-xs">Copy admin link</Button></div>{!FIREBASE_ENABLED && <p className="rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] leading-4 text-amber-800">Realtime phone viewing needs Firebase environment variables added in Netlify.</p>}</CardContent></Card>
            <Card className="border-amber-200 bg-white text-slate-900 shadow-xl"><CardContent className="space-y-2 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4" /> Draft setup</div><label className="block text-xs font-medium text-slate-700">Teams / managers, one per line</label><textarea value={managersText} onChange={(event) => setManagersText(event.target.value)} disabled={viewerMode} className="h-28 w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60" /><div><label className="block text-xs font-medium text-slate-700">Rounds</label><input type="number" min="1" max="20" value={rounds} onChange={(event) => setRounds(event.target.value)} disabled={viewerMode} className="mt-1 w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60" /></div><div className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs text-slate-700">Draft type: <span className="font-semibold text-slate-900">Classic snake</span></div><Button onClick={toggleTimerPause} variant="secondary" className="h-8 w-full rounded-xl text-xs" disabled={viewerMode || isDraftComplete || totalPicks === 0}>{isTimerPaused ? <Play className="mr-1 h-3 w-3" /> : <Pause className="mr-1 h-3 w-3" />}{isTimerPaused ? "Resume clock" : "Pause clock"}</Button><div className="grid grid-cols-2 gap-2"><Button onClick={undoPick} variant="secondary" className="h-8 rounded-xl text-xs" disabled={!drafted.length || viewerMode}><Undo2 className="mr-1 h-3 w-3" /> Undo</Button><Button onClick={resetDraft} variant="secondary" className="h-8 rounded-xl text-xs" disabled={!drafted.length || viewerMode}><RotateCcw className="mr-1 h-3 w-3" /> Reset</Button></div><div className="grid grid-cols-2 gap-2"><Button onClick={copyDraftSummary} className="h-8 rounded-xl text-xs"><ClipboardList className="mr-1 h-3 w-3" /> Copy</Button><Button onClick={exportCsv} className="h-8 rounded-xl text-xs"><Download className="mr-1 h-3 w-3" /> CSV</Button></div></CardContent></Card>
            <Card className="border-amber-200 bg-white text-slate-900 shadow-xl"><CardContent className="space-y-2 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><Plus className="h-4 w-4" /> Add player</div><input placeholder="Player name" value={customName} onChange={(event) => setCustomName(event.target.value)} disabled={viewerMode} className="w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60" /><input placeholder="Country" value={customCountry} onChange={(event) => setCustomCountry(event.target.value)} disabled={viewerMode} className="w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60" /><select value={customPosition} onChange={(event) => setCustomPosition(event.target.value)} disabled={viewerMode} className="w-full rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60">{positions.filter((item) => item !== "All" && item !== "Forward").map((item) => <option key={item}>{item}</option>)}</select><Button onClick={addCustomPlayer} disabled={viewerMode} className="h-8 w-full rounded-xl text-xs">Add to pool</Button></CardContent></Card>
          </div>
          {renderSectionShell("players", <Card className="border-amber-200 bg-white text-slate-900 shadow-xl"><CardContent className={viewerMode ? "p-2" : "p-3"}><div className={viewerMode ? "mb-2 flex flex-col gap-1 sm:flex-row sm:items-center" : "mb-3 flex flex-col gap-2 md:flex-row md:items-center"}><div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" /><input placeholder={viewerMode ? "Search remaining players" : "Search player, country, position, rank, or category"} value={query} onChange={(event) => setQuery(event.target.value)} className={viewerMode ? "w-full rounded-xl border border-amber-200 bg-amber-50 py-1.5 pl-8 pr-2 text-[11px] outline-none focus:ring-2 focus:ring-yellow-400" : "w-full rounded-xl border border-amber-200 bg-amber-50 py-2 pl-8 pr-2 text-xs outline-none focus:ring-2 focus:ring-yellow-400"} /></div><select value={position} onChange={(event) => setPosition(event.target.value)} className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none">{positions.map((item) => <option key={item}>{item}</option>)}</select><select value={country} onChange={(event) => setCountry(event.target.value)} className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none">{countries.map((item) => <option key={item}>{item}</option>)}</select><select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs outline-none">{categories.map((item) => <option key={item}>{item}</option>)}</select>{renderFullscreenButton("players")}</div><div className={viewerMode ? "grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" : "grid gap-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-6"}>{filteredPlayers.map((player) => <motion.button key={player.id} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => draftPlayer(player)} disabled={viewerMode || drafted.length >= totalPicks || totalPicks === 0} className={`${viewerMode ? "rounded-xl border-2 p-2 text-left shadow-md transition disabled:cursor-not-allowed disabled:opacity-90" : "rounded-2xl border-2 p-3 text-left shadow-lg transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40"} ${positionCardColour(player.position)}`}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><div className={viewerMode ? "truncate text-[11px] font-bold leading-tight text-slate-900" : "truncate text-sm font-bold text-slate-900"} title={player.name}>{player.name}</div><div className={viewerMode ? "flex items-center gap-1 truncate text-[10px] font-medium text-slate-600" : "flex items-center gap-1 truncate text-xs font-medium text-slate-600"}><CountryFlag country={player.country} className="h-4 w-6" /><span className="truncate">{player.country}</span></div></div><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${positionColour(player.position)}`}>{positionBadge(player.position)}</span></div><div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-slate-600"><span>#{player.rank}</span><span className={`rounded-full border px-2 py-1 text-[9px] font-black ${ratingBadgeColour(player.rating)}`}>{ratingLabel(player.rating)}</span></div></motion.button>)}</div></CardContent></Card>)}
        </div>
      </div>
    </div>
  );
}
