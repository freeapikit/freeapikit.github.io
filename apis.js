// The whole directory lives here.
// Open APIs (no key):  [name, category, what you get, test URL, docs URL]
// In a test URL, {word=hello} is a part visitors can change; ?name=value parts are always changeable.
// Free-key APIs:       [name, category, what you get, free limit, card note, get-a-key URL, source URL]
(function (root) {
  const open = [
    ["Open-Meteo Forecast", "Weather", "Live weather and forecasts for any coordinates", "https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m,wind_speed_10m", "https://open-meteo.com/en/docs"],
    ["Open-Meteo Air Quality", "Weather", "PM2.5, PM10 and AQI for any place", "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.61&longitude=77.21&current=pm2_5,pm10,us_aqi", "https://open-meteo.com/en/docs/air-quality-api"],
    ["Sunrise Sunset", "Weather", "Sunrise, sunset and twilight times", "https://api.sunrise-sunset.org/json?lat=28.61&lng=77.21&formatted=0", "https://sunrise-sunset.org/api"],
    ["US National Weather Service", "Weather", "Official US forecasts and alerts", "https://api.weather.gov/points/{coordinates=40.7128,-74.0060}", "https://www.weather.gov/documentation/services-web-api"],
    ["USGS Earthquakes", "Weather", "Recent earthquakes around the world", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/{feed=significant_month}.geojson", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php"],

    ["Frankfurter", "Money", "Daily currency rates from central banks", "https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR,EUR,GBP", "https://frankfurter.dev/"],
    ["ExchangeRate-API Open", "Money", "Exchange rates for every major currency", "https://open.er-api.com/v6/latest/{base=USD}", "https://www.exchangerate-api.com/docs/free"],
    ["Coinbase Prices", "Money", "Crypto spot prices for Bitcoin and other coins", "https://api.coinbase.com/v2/prices/{pair=BTC-USD}/spot", "https://docs.cdp.coinbase.com/coinbase-app/track-apis/prices"],
    ["CoinGecko", "Money", "Crypto prices in dollars, rupees and more", "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr", "https://docs.coingecko.com/"],
    ["Coinpaprika", "Money", "Crypto coin rank, supply and price changes", "https://api.coinpaprika.com/v1/tickers/{coin=btc-bitcoin}", "https://api.coinpaprika.com/"],
    ["Blockchain.com Ticker", "Money", "Crypto: Bitcoin price in many currencies", "https://blockchain.info/ticker", "https://www.blockchain.com/explorer/api/exchange_rates_api"],

    ["Open-Meteo Geocoding", "Places", "Turn a city name into coordinates", "https://geocoding-api.open-meteo.com/v1/search?name=Mumbai&count=1", "https://open-meteo.com/en/docs/geocoding-api"],
    ["India Pincode", "Places", "Post offices for any Indian PIN code", "https://api.postalpincode.in/pincode/{pincode=110001}", "https://www.postalpincode.in/Api-Details"],
    ["Zippopotam", "Places", "City and state from a postal code", "https://api.zippopotam.us/{country=us}/{postcode=90210}", "https://api.zippopotam.us/"],
    ["OSRM Routing", "Places", "Driving distance and time between two points", "https://router.project-osrm.org/route/v1/driving/{route=77.21,28.61;77.03,28.46}?overview=false", "https://project-osrm.org/docs/v5.24.0/api/"],
    ["Country.is", "Places", "Country of an IP address", "https://api.country.is/{ip=8.8.8.8}", "https://country.is/"],
    ["ipify", "Places", "Your visitor's public IP address", "https://api.ipify.org?format=json", "https://www.ipify.org/"],
    ["Nager.Date", "Places", "Public holidays by country and year", "https://date.nager.at/api/v3/PublicHolidays/{year=2027}/{country=US}", "https://date.nager.at/Api"],
    ["World Bank", "Places", "Population, GDP and other country data", "https://api.worldbank.org/v2/country/{country=IN}/indicator/{indicator=SP.POP.TOTL}?format=json&per_page=1", "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392"],
    ["CityBikes", "Places", "Bike-share networks in cities worldwide", "https://api.citybik.es/v2/networks/{network=velib}?fields=name,location", "https://docs.citybik.es/"],

    ["Wikipedia Summary", "Knowledge", "Short summary and image for any topic", "https://en.wikipedia.org/api/rest_v1/page/summary/{topic=India}", "https://en.wikipedia.org/api/rest_v1/"],
    ["Wikidata", "Knowledge", "Structured facts behind Wikipedia", "https://www.wikidata.org/w/api.php?action=wbsearchentities&search=India&language=en&limit=1&format=json&origin=*", "https://www.wikidata.org/wiki/Wikidata:Data_access"],
    ["Free Dictionary", "Knowledge", "Meanings, phonetics and audio", "https://api.dictionaryapi.dev/api/v2/entries/en/{word=hello}", "https://dictionaryapi.dev/"],
    ["Datamuse", "Knowledge", "Rhymes, synonyms and related words", "https://api.datamuse.com/words?rel_rhy=code&max=5", "https://www.datamuse.com/api/"],
    ["Open Library", "Knowledge", "Search millions of books", "https://openlibrary.org/search.json?q=atomic+habits&limit=1&fields=title,author_name,first_publish_year", "https://openlibrary.org/developers/api"],
    ["PoetryDB", "Knowledge", "Poems by title or author", "https://poetrydb.org/title/{title=Ozymandias}/lines.json", "https://poetrydb.org/"],
    ["Crossref", "Knowledge", "Research papers and DOIs", "https://api.crossref.org/works?query=attention&rows=1&select=title,DOI", "https://www.crossref.org/documentation/retrieve-metadata/rest-api/"],
    ["OpenAlex", "Knowledge", "Papers, authors and citation counts", "https://api.openalex.org/works?search=transformers&per-page=1&select=title,cited_by_count", "https://docs.openalex.org/"],
    ["GBIF Species", "Knowledge", "Names and classification of living things", "https://api.gbif.org/v1/species/match?name=Panthera%20tigris", "https://techdocs.gbif.org/en/openapi/"],
    ["Bhagavad Gita", "Knowledge", "Verses with translations", "https://vedicscriptures.github.io/slok/{chapter=1}/{verse=1}", "https://vedicscriptures.github.io/"],
    ["Al Quran Cloud", "Knowledge", "Quran verses in many editions", "https://api.alquran.cloud/v1/ayah/{ayah=1:1}/en.asad", "https://alquran.cloud/api"],
    ["Bible API", "Knowledge", "Bible verses by reference", "https://bible-api.com/{verse=john 3:16}", "https://bible-api.com/"],

    ["iTunes Search", "Media", "Songs, artists and 30-second previews", "https://itunes.apple.com/search?term=arijit+singh&entity=song&limit=1", "https://performance-partners.apple.com/search-api"],
    ["TVmaze", "Media", "TV shows, episodes and schedules", "https://api.tvmaze.com/singlesearch/shows?q=friends", "https://www.tvmaze.com/api"],
    ["Radio Browser", "Media", "Internet radio stations and stream links", "https://de1.api.radio-browser.info/json/stations/search?name=bollywood&limit=1", "https://api.radio-browser.info/"],
    ["Met Museum", "Media", "Artworks and public-domain images", "https://collectionapi.metmuseum.org/public/collection/v1/objects/{object=436535}", "https://metmuseum.github.io/"],
    ["Lorem Picsum", "Media", "Placeholder photos in any size", "https://picsum.photos/id/{photo=237}/info", "https://picsum.photos/"],
    ["DiceBear", "Media", "Avatars generated from any text", "https://api.dicebear.com/9.x/thumbs/svg?seed=hello", "https://www.dicebear.com/"],
    ["QR Server", "Media", "QR code image from any text or link", "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=hello", "https://goqr.me/api/"],
    ["The Color API", "Media", "Colour names and conversions", "https://www.thecolorapi.com/id?hex=6d28d9", "https://www.thecolorapi.com/docs"],

    ["ISS Tracker", "Space", "Where the space station is right now", "https://api.wheretheiss.at/v1/satellites/25544", "https://wheretheiss.at/w/developer"],
    ["Launch Library", "Space", "Upcoming rocket launches", "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=1&mode=list", "https://thespacedevs.com/llapi"],
    ["Spaceflight News", "Space", "Latest space articles", "https://api.spaceflightnewsapi.net/v4/articles/?limit=1", "https://api.spaceflightnewsapi.net/v4/docs/"],

    ["GitHub", "Developer", "Stars, forks and details of public repos", "https://api.github.com/repos/{owner=facebook}/{repo=react}", "https://docs.github.com/en/rest"],
    ["Hacker News Search", "Developer", "Search every Hacker News post", "https://hn.algolia.com/api/v1/search?query=claude&hitsPerPage=1", "https://hn.algolia.com/api"],
    ["Hacker News Official", "Developer", "Top, new and best story IDs", "https://hacker-news.firebaseio.com/v0/topstories.json?limitToFirst=5&orderBy=%22$key%22", "https://github.com/HackerNews/API"],
    ["DEV Community", "Developer", "Articles from dev.to", "https://dev.to/api/articles?per_page=1", "https://developers.forem.com/api"],
    ["npm Downloads", "Developer", "Weekly downloads of any package", "https://api.npmjs.org/downloads/point/last-week/{package=react}", "https://github.com/npm/registry/blob/main/docs/download-counts.md"],
    ["npm Registry", "Developer", "Version and details of any package", "https://registry.npmjs.org/{package=react}/latest", "https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md"],
    ["PyPI", "Developer", "Details of any Python package", "https://pypi.org/pypi/{package=requests}/json", "https://docs.pypi.org/api/json/"],
    ["Stack Exchange", "Developer", "Stack Overflow questions and answers", "https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&site=stackoverflow&pagesize=1", "https://api.stackexchange.com/docs"],
    ["CVE Search", "Developer", "Details of known security flaws", "https://cve.circl.lu/api/cve/{cve=CVE-2021-44228}", "https://cve.circl.lu/api/"],

    ["JSONPlaceholder", "Test data", "Fake posts, users and todos", "https://jsonplaceholder.typicode.com/{resource=todos}/{id=1}", "https://jsonplaceholder.typicode.com/"],
    ["DummyJSON", "Test data", "Fake products, carts and logins", "https://dummyjson.com/{resource=products}/{id=1}", "https://dummyjson.com/docs"],
    ["Random User", "Test data", "Made-up people with photos", "https://randomuser.me/api/", "https://randomuser.me/documentation"],
    ["Fake Store", "Test data", "Sample products for shop demos", "https://fakestoreapi.com/products/{id=1}", "https://fakestoreapi.com/docs"],
    ["Universities List", "Test data", "Universities and domains by country", "http://universities.hipolabs.com/search?country=India&limit=2", "https://github.com/Hipo/university-domains-list"],

    ["PokéAPI", "Fun", "Everything about every Pokémon", "https://pokeapi.co/api/v2/pokemon/{pokemon=pikachu}", "https://pokeapi.co/"],
    ["Rick and Morty", "Fun", "Characters, episodes and places", "https://rickandmortyapi.com/api/character/{character=1}", "https://rickandmortyapi.com/documentation"],
    ["SWAPI", "Fun", "Star Wars people, planets and ships", "https://swapi.info/api/people/{person=1}", "https://swapi.info/"],
    ["Studio Ghibli", "Fun", "Ghibli films and characters", "https://ghibliapi.vercel.app/films?limit=1&fields=title,release_date", "https://ghibliapi.vercel.app/"],
    ["Open Trivia DB", "Fun", "Quiz questions by topic and level", "https://opentdb.com/api.php?amount=1&type=multiple", "https://opentdb.com/api_config.php"],
    ["The Trivia API", "Fun", "More quiz questions, ready for apps", "https://the-trivia-api.com/v2/questions?limit=1", "https://the-trivia-api.com/"],
    ["JokeAPI", "Fun", "Programming jokes with a safe mode", "https://v2.jokeapi.dev/joke/{category=Programming}?safe-mode", "https://v2.jokeapi.dev/"],
    ["Advice Slip", "Fun", "One random piece of advice", "https://api.adviceslip.com/advice", "https://api.adviceslip.com/"],
    ["Cat Facts", "Fun", "Random facts about cats", "https://catfact.ninja/fact", "https://catfact.ninja/"],
    ["Dog CEO", "Fun", "Random dog photos by breed", "https://dog.ceo/api/breed/{breed=husky}/images/random", "https://dog.ceo/dog-api/documentation/"],
    ["Deck of Cards", "Fun", "Shuffle and draw playing cards", "https://deckofcardsapi.com/api/deck/new/draw/?count=1", "https://deckofcardsapi.com/"],
    ["TheMealDB", "Fun", "Random recipes with photos", "https://www.themealdb.com/api/json/v1/1/random.php", "https://www.themealdb.com/api.php"],
    ["Open Food Facts", "Fun", "Nutrition details from a barcode", "https://world.openfoodfacts.org/api/v2/product/{barcode=3017620422003}?fields=product_name,nutriscore_grade", "https://openfoodfacts.github.io/openfoodfacts-server/api/"]
  ];

  const ask = "Card: not stated, check at signup";
  const keyed = [
    ["Google Gemini", "AI", "Google's AI models by API", "Free tokens on some models; limits vary by model", ask, "https://aistudio.google.com/", "https://ai.google.dev/gemini-api/docs/pricing"],
    ["Groq", "AI", "Very fast open AI models", "Free plan; limits vary by model", ask, "https://console.groq.com/keys", "https://console.groq.com/docs/rate-limits"],
    ["OpenRouter", "AI", "Many AI models with one key", "Models ending in :free, 50 requests a day, 20 a minute", ask, "https://openrouter.ai/sign-up", "https://openrouter.ai/docs/api-reference/limits"],
    ["Cloudflare Workers AI", "AI", "Run AI models on Cloudflare", "10,000 Neurons a day", ask, "https://dash.cloudflare.com/", "https://developers.cloudflare.com/workers-ai/platform/pricing/"],
    ["Cohere", "AI", "Chat, embeddings and rerank", "1,000 calls a month on a trial key", ask, "https://dashboard.cohere.com/api-keys", "https://docs.cohere.com/docs/rate-limits"],
    ["Tavily", "AI", "Web search made for AI agents", "1,000 credits a month", "No card needed", "https://app.tavily.com", "https://docs.tavily.com/documentation/api-credits"],
    ["Monid Social", "AI", "Read Reddit, TikTok and YouTube", "50 calls an hour, 200 a day", ask, "https://app.monid.ai/?onboarding=1", "https://monid.ai/lp/free-social-api"],
    ["OpenWeather", "Weather", "Current weather and forecasts", "60 calls a minute, 1,000,000 a month", ask, "https://home.openweathermap.org/users/sign_up", "https://openweathermap.org/price"],
    ["TMDB", "Media", "Movies, shows, posters and cast", "Free for non-commercial use, with credit to TMDB", ask, "https://www.themoviedb.org/settings/api", "https://developer.themoviedb.org/docs/faq"],
    ["Unsplash", "Media", "High-quality free photos", "50 requests an hour in demo mode", ask, "https://unsplash.com/oauth/applications", "https://unsplash.com/documentation"],
    ["Pexels", "Media", "Free photos and videos", "200 requests an hour, 20,000 a month", ask, "https://www.pexels.com/api/", "https://www.pexels.com/api/documentation/"],
    ["GNews", "Knowledge", "News search with a 12-hour delay", "100 requests a day, non-commercial", "No card needed", "https://gnews.io/register", "https://gnews.io/pricing"],
    ["NewsAPI", "Knowledge", "Headlines with a 24-hour delay", "100 requests a day, development only", ask, "https://newsapi.org/register", "https://newsapi.org/pricing"],
    ["Resend", "Developer", "Send email from your app", "3,000 emails a month, 100 a day", ask, "https://resend.com/signup", "https://resend.com/pricing"]
  ];

  const encode = (v) => encodeURIComponent(v).replace(/%(2C|3A|3B|24)/g, decodeURIComponent);
  const PART = /\{(\w+)=([^}]*)\}/g;
  const decode = (v) => decodeURIComponent(v.replace(/\+/g, " "));

  // The changeable parts of a test URL: [{ key, value }]
  function fields(template) {
    const [path, query = ""] = template.split("?");
    return [...[...path.matchAll(PART)].map((m) => ({ key: m[1], value: m[2] })),
      ...query.split("&").filter((q) => q.includes("=")).map((q) => { const i = q.indexOf("="); return { key: q.slice(0, i), value: decode(q.slice(i + 1)) }; })];
  }
  // Puts values (an object, by key) into a test URL. Anything missing keeps its default.
  function build(template, values = {}) {
    const [path, query] = template.split("?");
    const base = path.replace(PART, (_, key, value) => encode(values[key] ?? value));
    if (query === undefined) return base;
    return base + "?" + query.split("&").map((q) => { const i = q.indexOf("="); if (i < 0) return q; const key = q.slice(0, i); return key + "=" + encode(values[key] ?? decode(q.slice(i + 1))); }).join("&");
  }

  const data = {
    fields, build,
    checked: "30 December 2026",
    gate: true, // false = the list is open to everyone
    // Launch posts: when a person has one here, only that post unlocks their page.
    // Example: imarun_chauhan: "https://x.com/imarun_chauhan/status/1234567890"
    posts: {},
    // Page number = place in this list. Add new people at the end, then run: node build.js
    people: ["imarun_chauhan", "Krishnasagrawal", "BharukaShraddha", "Ai_Vaidehi", "aastha_mhaske", "dkare1009", "khushabu_27", "_Ai_Yash_", "Neha_Singh_Ai", "AI_Anamika", "eliana_usa", "SachinKumar_76"],
    apis: [
      ...open.map(([name, cat, what, template, docs]) => ({ name, cat, what, template, url: build(template), docs, open: true })),
      ...keyed.map(([name, cat, what, limit, card, key, docs]) => ({ name, cat, what, limit, card, key, docs, open: false }))
    ]
  };
  if (typeof module !== "undefined") module.exports = data; else root.FREEAPIS = data;
})(this);
