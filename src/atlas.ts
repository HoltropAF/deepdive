// Turns the words you wrote down ("Tulamben, Bali") into a place on the map, with its country, sea and continent.
// A place counts for the continent its country is in; islands of their own follow the list of the United Nations.
// Aruba, Bonaire and Curaçao are the exception: they lie just off Venezuela, so they count as South America.
import type { Dive } from "./dives";

const NA = "North America", SA = "South America", EU = "Europe", AF = "Africa", AS = "Asia", OC = "Oceania";
const countries: Record<string, Array<[name: string, lon: number, lat: number, also?: string]>> = {
  [EU]: [["Netherlands", 4.2, 52.2, "nederland|holland|zeeland"], ["Belgium", 3, 51.3, "belgie|belgië"], ["Germany", 10, 54.2, "deutschland"], ["Denmark", 10, 56], ["Norway", 8, 61], ["Sweden", 16, 58], ["Finland", 24, 60.2], ["Iceland", -19, 65], ["United Kingdom", -3, 53.5, "england|scotland|wales|great britain|uk"], ["Ireland", -8, 53.3], ["France", 5, 43.5], ["Spain", 1.5, 40, "españa"], ["Portugal", -8.7, 39], ["Italy", 12, 42.5, "italia|sicily|sardinia"], ["Malta", 14.4, 35.9, "gozo|comino"], ["Croatia", 15.5, 43.8], ["Slovenia", 13.6, 45.5], ["Montenegro", 18.8, 42.2], ["Albania", 19.5, 40.8], ["Greece", 24, 38, "crete|santorini"], ["Switzerland", 8, 47], ["Austria", 14, 47.5], ["Poland", 18, 54.3], ["Estonia", 24.5, 59.2], ["Bulgaria", 28, 43], ["Romania", 28.8, 44.2], ["Monaco", 7.4, 43.7]],
  [AF]: [["Egypt", 34, 27], ["Sudan", 37.5, 19.6], ["Djibouti", 43, 11.6], ["Kenya", 40, -4], ["Tanzania", 39.4, -6.2], ["Mozambique", 35.5, -23.5], ["South Africa", 31, -29], ["Madagascar", 47, -14], ["Seychelles", 55.5, -4.6], ["Mauritius", 57.6, -20.3], ["Réunion", 55.5, -21.1, "reunion"], ["Mayotte", 45.2, -12.8], ["Comoros", 43.4, -11.8], ["Cape Verde", -23.5, 15.8, "cabo verde"], ["Morocco", -8, 32], ["Tunisia", 10.8, 36], ["Senegal", -17.3, 14.7], ["Ghana", -1, 5], ["São Tomé and Príncipe", 6.7, 0.5, "sao tome"]],
  [AS]: [["Indonesia", 118, -4], ["Malaysia", 111, 4], ["Thailand", 99.5, 9.5], ["Philippines", 123, 11], ["Vietnam", 109, 12.5], ["Cambodia", 103.5, 10.5], ["Myanmar", 97.8, 11.5, "burma"], ["Singapore", 103.8, 1.3], ["Brunei", 114.7, 5], ["Timor-Leste", 125.7, -8.6, "east timor"], ["Maldives", 73.4, 3.5], ["Sri Lanka", 80.8, 7.5], ["India", 74, 13], ["Japan", 135, 34], ["South Korea", 128, 34.5], ["China", 110, 18.5], ["Taiwan", 121, 22.5], ["Hong Kong", 114.2, 22.3], ["Turkey", 29.5, 36.4, "türkiye|turkije"], ["Cyprus", 33.3, 34.9], ["Israel", 34.9, 30.5], ["Jordan", 35, 29.5], ["Lebanon", 35.5, 34], ["Saudi Arabia", 38.5, 21.8], ["Yemen", 50, 14], ["Oman", 58.5, 23], ["United Arab Emirates", 55.5, 25.3, "uae|dubai|fujairah"], ["Qatar", 51.4, 25.3], ["Bahrain", 50.6, 26.1], ["Kuwait", 48, 29.3], ["Russia", 132, 43]],
  [OC]: [["Australia", 146, -18.5], ["New Zealand", 174.7, -36.5], ["Papua New Guinea", 148, -8], ["Solomon Islands", 160, -9.2], ["Fiji", 178, -17.8], ["Tonga", -175, -20], ["Samoa", -172, -13.7], ["Vanuatu", 167.5, -16], ["New Caledonia", 165.5, -21.5], ["French Polynesia", -149.5, -17.3, "tahiti|moorea|rangiroa|fakarava"], ["Palau", 134.5, 7.4], ["Micronesia", 151.8, 7.4, "chuuk|truk|yap"], ["Marshall Islands", 171, 7.1, "bikini atoll"], ["Guam", 144.8, 13.4], ["Cook Islands", -159.8, -21.2], ["Kiribati", 173, 1.4]],
  [NA]: [["Mexico", -100, 21], ["United States", -81, 27, "usa|florida"], ["Canada", -125, 50], ["Belize", -87.8, 17.3], ["Honduras", -86.5, 16.3, "roatan|roatán|utila"], ["Guatemala", -88.6, 15.8], ["El Salvador", -89, 13.4], ["Nicaragua", -83, 12.2], ["Costa Rica", -85.8, 10.3], ["Panama", -82, 9.3], ["Cuba", -79, 21.8], ["Bahamas", -77, 24.5], ["Jamaica", -77.5, 18.5], ["Dominican Republic", -69, 18.6], ["Haiti", -72.8, 18.8], ["Puerto Rico", -66.3, 18.2], ["Turks and Caicos", -72, 21.7], ["Cayman Islands", -81.2, 19.3], ["Caribbean Netherlands", -68.3, 12.2], ["Sint Maarten", -63.1, 18.05, "saint martin|st maarten"], ["Virgin Islands", -64.6, 18.4], ["Antigua and Barbuda", -61.8, 17.1, "antigua"], ["Guadeloupe", -61.6, 16.2], ["Dominica", -61.4, 15.4], ["Martinique", -61, 14.6], ["Saint Lucia", -61, 13.9, "st lucia"], ["Saint Vincent and the Grenadines", -61.2, 13.2, "st vincent"], ["Barbados", -59.6, 13.2], ["Grenada", -61.7, 12.1], ["Trinidad and Tobago", -60.7, 11.2, "tobago|trinidad"], ["Bermuda", -64.8, 32.3]],
  [SA]: [["Colombia", -75.5, 10.5], ["Venezuela", -66.8, 11.8], ["Curaçao", -69, 12.2, "curacao"], ["Aruba", -70, 12.5], ["Ecuador", -81, -1.5], ["Peru", -80.8, -4.3], ["Brazil", -37, -12, "brasil"], ["Uruguay", -54.5, -34.8], ["Argentina", -64, -42.7], ["Chile", -71.5, -30]],
  Antarctica: [["Antarctica", -60, -58]],
};
const CS = "Caribbean Sea", RS = "Red Sea", ATL = "Atlantic Ocean", PAC = "Pacific Ocean", IND = "Indian Ocean", MED = "Mediterranean Sea", GT = "Gulf of Thailand", AN = "Andaman Sea", CEL = "Celebes Sea", NS = "North Sea";
// Places divers go to that say more than their country. The first that fits counts.
const places: Array<[words: string, name: string, lon: number, lat: number, country: string, sea: string]> = [
  ["bonaire", "Bonaire", -68.3, 12.2, "Caribbean Netherlands", CS], ["saba", "Saba", -63.2, 17.6, "Caribbean Netherlands", CS], ["statia|sint eustatius", "Sint Eustatius", -63, 17.5, "Caribbean Netherlands", CS],
  ["gilis?|gili (air|trawangan|meno|islands)|lombok", "Gili Islands", 116.06, -8.35, "Indonesia", "Bali Sea"], ["nusa (penida|lembongan|ceningan)", "Nusa Penida", 115.5, -8.72, "Indonesia", "Lombok Strait"], ["tulamben|amed|bali", "Bali", 115.6, -8.28, "Indonesia", "Bali Sea"], ["komodo|labuan bajo", "Komodo", 119.5, -8.55, "Indonesia", "Flores Sea"], ["raja ampat|misool|waigeo", "Raja Ampat", 130.5, -0.6, "Indonesia", "Halmahera Sea"], ["bunaken|manado", "Bunaken", 124.75, 1.62, "Indonesia", CEL], ["lembeh", "Lembeh", 125.24, 1.47, "Indonesia", "Molucca Sea"], ["wakatobi", "Wakatobi", 123.6, -5.4, "Indonesia", "Banda Sea"], ["banda", "Banda Islands", 129.9, -4.5, "Indonesia", "Banda Sea"], ["derawan|maratua|sangalaki", "Derawan", 118.4, 2.3, "Indonesia", CEL],
  ["sipadan|mabul|kapalai|semporna", "Sipadan", 118.63, 4.12, "Malaysia", CEL], ["perhentian|redang", "Perhentian Islands", 102.75, 5.9, "Malaysia", "South China Sea"], ["tioman", "Tioman", 104.17, 2.8, "Malaysia", "South China Sea"], ["kota kinabalu|layang|borneo|sabah", "Sabah", 116, 6, "Malaysia", "South China Sea"],
  ["koh tao|ko tao|samui|koh phangan", "Koh Tao", 99.84, 10.1, "Thailand", GT], ["similan|surin|richelieu", "Similan Islands", 97.65, 8.65, "Thailand", AN], ["phuket|phi phi|koh lanta|krabi|racha", "Phuket", 98.5, 7.75, "Thailand", AN], ["koh lipe|ko lipe", "Koh Lipe", 99.3, 6.5, "Thailand", AN], ["pattaya|koh chang", "Pattaya", 100.8, 12.9, "Thailand", GT],
  ["tubbataha|palawan|coron|el nido", "Palawan", 119.6, 11, "Philippines", "Sulu Sea"], ["anilao|puerto galera|batangas", "Anilao", 120.9, 13.7, "Philippines", "South China Sea"], ["malapascua|moalboal|cebu|bohol|panglao|dumaguete|dauin|apo island", "Visayas", 123.8, 10, "Philippines", "Bohol Sea"],
  ["dahab|sharm|ras mohammed|nuweiba", "Sinai", 34.45, 28.1, "Egypt", RS], ["marsa alam|abu dabbab|elphinstone|hurghada|el gouna|safaga|quseir|brothers|daedalus|red sea", "Egyptian Red Sea", 34.4, 26.2, "Egypt", RS], ["aqaba", "Aqaba", 35, 29.45, "Jordan", RS], ["eilat", "Eilat", 34.95, 29.53, "Israel", RS],
  ["cozumel|playa del carmen|canc[uú]n|isla mujeres|tulum|cenotes?|yucat[aá]n", "Yucatán", -87, 20.5, "Mexico", CS], ["la paz|cabo pulmo|baja|cabo san lucas", "Baja California", -109.8, 23.7, "Mexico", "Gulf of California"], ["socorro|revillagigedo", "Socorro", -111, 18.8, "Mexico", PAC],
  ["tenerife|el hierro|la palma|gran canaria|lanzarote|fuerteventura|la gomera|canar(y|ies)( islands?)?", "Canary Islands", -16.5, 28.2, "Spain", ATL], ["mallorca|majorca|menorca|ibiza|formentera|balearics?", "Balearic Islands", 3, 39.5, "Spain", MED], ["medes|costa brava|cabo de palos|estartit", "Spanish coast", 3.2, 42, "Spain", MED],
  ["azor(es|en)|pico island|faial|s[aã]o miguel|santa maria", "Azores", -28, 38.4, "Portugal", ATL], ["madeira", "Madeira", -16.9, 32.7, "Portugal", ATL],
  ["corsica", "Corsica", 9, 42, "France", MED], ["marseille|port cros|hy[eè]res", "Provence", 6, 43, "France", MED],
  ["hawaii|kona|maui|oahu", "Hawaii", -156, 20, "United States", PAC], ["california|monterey|catalina", "California", -120, 34, "United States", PAC], ["key largo|florida", "Florida", -80.4, 25.1, "United States", ATL],
  ["great barrier reef|cairns|port douglas|townsville", "Great Barrier Reef", 146.2, -16.7, "Australia", "Coral Sea"], ["ningaloo|exmouth", "Ningaloo", 113.8, -22.6, "Australia", IND],
  ["gal[aá]pagos", "Galápagos", -90.6, -0.6, "Ecuador", PAC], ["cocos island", "Cocos Island", -87, 5.5, "Costa Rica", PAC], ["malpelo", "Malpelo", -81.6, 4, "Colombia", PAC], ["cartagena|san andr[eé]s|providencia|taganga", "Colombian Caribbean", -75.6, 10.5, "Colombia", CS], ["fernando de noronha", "Fernando de Noronha", -32.4, -3.85, "Brazil", ATL],
  ["kalimantan|borneo|balikpapan", "Kalimantan", 117.8, 1.1, "Indonesia", ""], ["karimunjawa|java", "Karimunjawa", 110.45, -5.85, "Indonesia", "Java Sea"], ["togean|togian", "Togian Islands", 121.9, -0.4, "Indonesia", ""],
  ["bira|selayar", "South Sulawesi", 120.45, -5.65, "Indonesia", "Flores Sea"], ["sulawesi", "Sulawesi", 121, -0.95, "Indonesia", ""], ["maumere|flores", "Flores", 122.2, -8.6, "Indonesia", "Flores Sea"],
  ["alor", "Alor", 124.4, -8.2, "Indonesia", ""], ["ambon", "Ambon", 128.1, -3.7, "Indonesia", "Banda Sea"], ["halmahera|ternate|morotai", "Halmahera", 127.5, 0.8, "Indonesia", "Molucca Sea"],
  ["pulau weh|sabang", "Pulau Weh", 95.3, 5.85, "Indonesia", AN], ["sumatra|mentawai", "Sumatra", 100.3, -1, "Indonesia", IND], ["bintan|batam", "Bintan", 104.5, 1.15, "Indonesia", ""],
  ["sarawak|miri|kuching", "Sarawak", 113.95, 4.45, "Malaysia", "South China Sea"], ["langkawi", "Langkawi", 99.75, 6.35, "Malaysia", AN], ["boracay", "Boracay", 121.9, 11.95, "Philippines", ""],
  ["siargao", "Siargao", 126.1, 9.85, "Philippines", PAC], ["donsol|ticao|masbate", "Donsol", 123.6, 12.85, "Philippines", ""], ["subic( bay)?", "Subic Bay", 120.2, 14.75, "Philippines", "South China Sea"],
  ["camiguin", "Camiguin", 124.7, 9.2, "Philippines", "Bohol Sea"], ["nha trang", "Nha Trang", 109.25, 12.2, "Vietnam", "South China Sea"], ["phu quoc", "Phu Quoc", 103.95, 10.1, "Vietnam", GT],
  ["con dao", "Con Dao", 106.6, 8.7, "Vietnam", "South China Sea"], ["koh rong|sihanoukville", "Koh Rong", 103.3, 10.7, "Cambodia", GT], ["andaman islands?|andamans|havelock|swaraj dweep", "Andaman Islands", 92.95, 12, "India", AN],
  ["goa", "Goa", 73.8, 15.4, "India", "Arabian Sea"], ["lakshadweep", "Lakshadweep", 72.3, 10.85, "India", "Arabian Sea"], ["trincomalee|pigeon island", "Trincomalee", 81.2, 8.65, "Sri Lanka", IND],
  ["okinawa|kerama", "Okinawa", 127.8, 26.35, "Japan", "East China Sea"], ["yonaguni|ishigaki", "Ishigaki", 124.15, 24.4, "Japan", "East China Sea"], ["izu|osezaki", "Izu", 138.95, 34.75, "Japan", PAC],
  ["jeju", "Jeju", 126.55, 33.25, "South Korea", "East China Sea"], ["kenting", "Kenting", 120.8, 21.95, "Taiwan", ""], ["ari atoll", "Ari Atoll", 72.85, 3.9, "Maldives", IND],
  ["baa atoll|hanifaru", "Baa Atoll", 73, 5.2, "Maldives", IND], ["addu|gan", "Addu Atoll", 73.15, -0.65, "Maldives", IND], ["ka[sş]", "Kaş", 29.65, 36.2, "Turkey", MED],
  ["bodrum", "Bodrum", 27.4, 37, "Turkey", "Aegean Sea"], ["crete|kreta", "Crete", 24.9, 35.35, "Greece", MED], ["santorini", "Santorini", 25.4, 36.4, "Greece", "Aegean Sea"],
  ["za[kq][yi]nthos|zante", "Zakynthos", 20.85, 37.75, "Greece", "Ionian Sea"], ["sardinia|sardegna|tavolara", "Sardinia", 9.65, 40.9, "Italy", MED], ["ustica|sicily|sicilia", "Sicily", 13.2, 38.15, "Italy", MED],
  ["elba", "Elba", 10.3, 42.78, "Italy", MED], ["portofino|liguria", "Portofino", 9.2, 44.3, "Italy", MED], ["gozo|comino", "Gozo", 14.25, 36.05, "Malta", MED],
  ["istria|rovinj|pula", "Istria", 13.65, 45, "Croatia", "Adriatic Sea"], ["vis", "Vis", 16.15, 43.05, "Croatia", "Adriatic Sea"], ["algarve|lagos|portim[aã]o|sagres", "Algarve", -8.4, 37.1, "Portugal", ATL],
  ["sesimbra|berlengas", "Sesimbra", -9.1, 38.43, "Portugal", ATL], ["galicia", "Galicia", -8.9, 42.6, "Spain", ATL], ["silfra|thingvellir|þingvellir", "Silfra", -21.1, 64.25, "Iceland", ""],
  ["lofoten", "Lofoten", 14, 68.2, "Norway", "Norwegian Sea"], ["scapa flow|orkney", "Scapa Flow", -3.1, 58.9, "United Kingdom", ""], ["farne islands?", "Farne Islands", -1.6, 55.62, "United Kingdom", NS],
  ["cornwall|scilly|plymouth", "Cornwall", -5, 50.15, "United Kingdom", ""], ["oban|sound of mull", "Oban", -5.5, 56.4, "United Kingdom", ""], ["vinkeveen", "Vinkeveen", 4.95, 52.22, "Netherlands", ""],
  ["hemmoor", "Hemmoor", 9.14, 53.7, "Germany", ""], ["zanzibar|mnemba", "Zanzibar", 39.4, -6.1, "Tanzania", IND], ["pemba", "Pemba", 39.75, -5.15, "Tanzania", IND],
  ["mafia island", "Mafia Island", 39.75, -7.85, "Tanzania", IND], ["tofo|inhambane", "Tofo", 35.55, -23.85, "Mozambique", IND], ["ponta do ouro", "Ponta do Ouro", 32.9, -26.85, "Mozambique", IND],
  ["sodwana( bay)?", "Sodwana Bay", 32.7, -27.55, "South Africa", IND], ["aliwal|umkomaas|protea banks|durban", "Aliwal Shoal", 30.8, -30.25, "South Africa", IND], ["cape town|false bay|simon'?s town|gansbaai", "Cape Town", 18.45, -34.15, "South Africa", ATL],
  ["nosy be", "Nosy Be", 48.25, -13.35, "Madagascar", IND], ["watamu|malindi", "Watamu", 40.05, -3.35, "Kenya", IND], ["diani|mombasa", "Diani", 39.6, -4.3, "Kenya", IND],
  ["port sudan|sanganeb", "Port Sudan", 37.3, 19.6, "Sudan", RS], ["jeddah|yanbu", "Jeddah", 39.1, 21.6, "Saudi Arabia", RS], ["socotra", "Socotra", 53.9, 12.6, "Yemen", IND],
  ["musandam", "Musandam", 56.3, 26.25, "Oman", ""], ["muscat|da[iy]maniyat", "Muscat", 58.5, 23.65, "Oman", "Gulf of Oman"], ["fujairah|dibba", "Fujairah", 56.35, 25.4, "United Arab Emirates", "Gulf of Oman"],
  ["sydney", "Sydney", 151.3, -33.9, "Australia", "Tasman Sea"], ["byron bay", "Byron Bay", 153.6, -28.6, "Australia", PAC], ["tasmania", "Tasmania", 148, -43, "Australia", "Tasman Sea"],
  ["perth|rottnest", "Perth", 115.6, -32, "Australia", IND], ["poor knights|tutukaka", "Poor Knights", 174.6, -35.55, "New Zealand", PAC], ["kimbe( bay)?", "Kimbe Bay", 150.2, -5.45, "Papua New Guinea", ""],
  ["milne bay|alotau", "Milne Bay", 150.6, -10.4, "Papua New Guinea", ""], ["yap", "Yap", 138.1, 9.5, "Micronesia", PAC], ["bora bora", "Bora Bora", -151.75, -16.5, "French Polynesia", PAC],
  ["rangiroa|fakarava|tuamotus?", "Tuamotus", -146.5, -15.6, "French Polynesia", PAC], ["rarotonga|aitutaki", "Rarotonga", -159.8, -21.2, "Cook Islands", PAC], ["bay islands|roat[aá]n|utila", "Bay Islands", -86.5, 16.35, "Honduras", CS],
  ["ambergris( caye)?|san pedro|caye caulker", "Ambergris Caye", -87.95, 17.95, "Belize", CS], ["bocas( del toro)?", "Bocas del Toro", -82.2, 9.35, "Panama", CS], ["coiba|santa catalina", "Coiba", -81.7, 7.5, "Panama", PAC],
  ["guanacaste|playa del coco|ca[nñ]o island", "Guanacaste", -85.8, 10.5, "Costa Rica", PAC], ["jardines de la reina", "Jardines de la Reina", -78.9, 20.8, "Cuba", CS], ["nassau|new providence", "Nassau", -77.4, 25, "Bahamas", ATL],
  ["bimini", "Bimini", -79.3, 25.7, "Bahamas", ATL], ["tiger beach|grand bahama|freeport", "Grand Bahama", -78.6, 26.55, "Bahamas", ATL], ["vancouver island|port hardy|nanaimo", "Vancouver Island", -126.5, 50.5, "Canada", PAC],
  ["tobermory", "Tobermory", -81.65, 45.25, "Canada", ""], ["north carolina|outer banks|morehead city", "North Carolina", -76.6, 34.65, "United States", ATL], ["santa marta", "Santa Marta", -74.2, 11.3, "Colombia", CS],
  ["los roques", "Los Roques", -66.7, 11.85, "Venezuela", CS], ["arraial do cabo|b[uú]zios", "Arraial do Cabo", -42, -22.95, "Brazil", ATL], ["abrolhos", "Abrolhos", -38.7, -17.95, "Brazil", ATL],
  ["puerto madryn|pen[ií]nsula vald[eé]s", "Puerto Madryn", -65, -42.75, "Argentina", ATL], ["easter island|rapa nui|isla de pascua", "Easter Island", -109.35, -27.1, "Chile", PAC],
  ["dreischor|scharendijke|grevelingen|den osse", "Grevelingen", 3.95, 51.74, "Netherlands", ""], ["oosterschelde|zoetersbout|zierikzee", "Oosterschelde", 3.9, 51.63, "Netherlands", NS],
];
// Countries with one sea to dive in.
const seas: Record<string, string> = { Maldives: IND, "Sri Lanka": IND, Seychelles: IND, Mauritius: IND, "Réunion": IND, Mayotte: IND, Comoros: IND, Kenya: IND, Tanzania: IND, Mozambique: IND, Sudan: RS, Egypt: RS, Jordan: RS, Malta: MED, Cyprus: MED, Tunisia: MED, Italy: MED, Croatia: "Adriatic Sea", Slovenia: "Adriatic Sea", Montenegro: "Adriatic Sea", Belize: CS, Honduras: CS, Jamaica: CS, "Cayman Islands": CS, "Curaçao": CS, Aruba: CS, "Caribbean Netherlands": CS, "Sint Maarten": CS, "Saint Lucia": CS, Grenada: CS, Palau: PAC, Fiji: PAC, Tonga: PAC, "French Polynesia": PAC, Micronesia: PAC, "Cape Verde": ATL, Bermuda: ATL, Iceland: ATL, Vietnam: "South China Sea", Cambodia: GT, Myanmar: AN, Belgium: NS, Antarctica: "Southern Ocean" };

export type Spot = { name: string; lon: number; lat: number; country: string; sea: string; continent: string };
const whole = (words: string) => new RegExp(`(^|[^\\p{L}])(${words})(?=$|[^\\p{L}])`, "iu");
const nations = Object.entries(countries).flatMap(([continent, list]) => list.map(([name, lon, lat, also]) => ({ test: whole(also ? `${name}|${also}` : name), spot: { name, lon, lat, country: name, sea: seas[name] || "", continent } satisfies Spot })));
const continentOf = new Map(nations.map(({ spot }) => [spot.country, spot.continent]));
const known = places.map(([words, name, lon, lat, country, sea]) => ({ test: whole(words), spot: { name, lon, lat, country, sea, continent: name === "Bonaire" ? SA : continentOf.get(country)! } satisfies Spot }));
export const allSpots = [...known, ...nations].map((one) => one.spot);

const cache = new Map<string, Spot | undefined>();
// Places you looked up yourself, by the words you wrote. They come before what the app knows.
export type FoundSpots = Record<string, { name: string; country: string; lon: number; lat: number }>;
export const wordsKey = (words: string) => words.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 80);
export function cleanFound(raw: unknown): FoundSpots {
  const within = (value: unknown, most: number) => typeof value === "number" && Math.abs(value) <= most;
  return Object.fromEntries(Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw as FoundSpots : {}).filter(([key, one]) => key && one && typeof one.name === "string" && typeof one.country === "string" && within(one.lon, 180) && within(one.lat, 90)).slice(-200)
    .map(([key, { name, country, lon, lat }]) => [wordsKey(key), { name: name.slice(0, 60), country: country.slice(0, 60), lon, lat }]));
}
let mine: FoundSpots = {};
export function rememberFound(found: FoundSpots = {}) { if (found === mine) return; mine = found; cache.clear(); }
function mineOf({ place, area }: Pick<Dive, "place" | "area">): Spot | undefined {
  const one = mine[wordsKey(area)] || (area.trim() ? undefined : mine[wordsKey(place)]);
  if (!one) return undefined;
  const nation = nations.find(({ test }) => test.test(one.country))?.spot;
  return { ...one, country: nation?.country || one.country, sea: nation ? seas[nation.country] || "" : "", continent: nation?.continent || "" };
}
// What the dive says itself comes first, and then the name of its trip. A place says more than a country.
export function spotOf(dive: Pick<Dive, "place" | "area">, trip = ""): Spot | undefined {
  const own = `${dive.place} · ${dive.area}`, key = `${own} · ${trip}`;
  if (!cache.has(key)) {
    const looked = mineOf(dive);
    if (looked) { cache.set(key, looked); return looked; }
    const nation = nations.find(({ test }) => test.test(dive.area)) || nations.find(({ test }) => test.test(own)) || nations.find(({ test }) => test.test(trip));
    // A dive site abroad can be named after somewhere else, so the country you wrote down has to agree.
    const agrees = (one: { spot: Spot }) => !nation || nation.spot.country === one.spot.country;
    cache.set(key, (known.find((one) => agrees(one) && one.test.test(dive.area)) || known.find((one) => agrees(one) && one.test.test(own)) || known.find((one) => agrees(one) && one.test.test(trip)) || nation)?.spot);
  }
  return cache.get(key);
}
