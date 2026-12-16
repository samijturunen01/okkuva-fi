/**
 * GENERATED – älä muokkaa käsin. Lähde: src/domain/ (npm run build:core).
 * Okkuva × Hades Design – jaettu domain-ydin (hinnasto, valinnat, hinnoittelu, palaveriaika, lähetys).
 * Hinnasto: 2026-12-v1
 * Lähteiden SHA-256: 0bec8035e0d69ed89957866be2e5a37f748f2a2c17e6663361d99fdb97c4176f
 */
var OkkuvaCore = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/domain/catalog/catalog.ts
	var CATALOG_VERSION = "2026-12-v1";
	var CATALOG = {
		version: CATALOG_VERSION,
		currency: "EUR",
		pricesExcludeVat: true,
		items: {
			"site-one-page": {
				label: "Yksisivuiset verkkosivut",
				group: "website",
				kind: "one-time",
				unitCents: 8e4,
				unit: "kpl",
				discountable: true
			},
			"site-multi-page": {
				label: "Monisivuiset verkkosivut",
				group: "website",
				kind: "one-time",
				unitCents: 1e5,
				unit: "kpl",
				discountable: true
			},
			"addon-booking": {
				label: "Ajanvarauskalenteri ja hallintapaneeli",
				group: "website",
				kind: "one-time",
				unitCents: 4e4,
				unit: "kpl",
				discountable: true
			},
			"addon-shop": {
				label: "Verkkokauppa ja hallintapaneeli",
				group: "website",
				kind: "one-time",
				unitCents: 5e4,
				unit: "kpl",
				discountable: true
			},
			"addon-language": {
				label: "Monikielisyys (sis. käännökset)",
				group: "website",
				kind: "one-time",
				unitCents: 1e4,
				unit: "lisäkieli",
				discountable: true
			},
			"addon-analytics": {
				label: "Analytiikka",
				group: "website",
				kind: "one-time",
				unitCents: 1e4,
				unit: "kpl",
				discountable: true
			},
			"pay-card": {
				label: "Korttimaksujen integraatio",
				group: "payments",
				kind: "monthly",
				unitCents: 0,
				unit: "kk",
				discountable: false
			},
			"pay-bank": {
				label: "Suomalaiset verkkopankkimaksut",
				group: "payments",
				kind: "monthly",
				unitCents: 2500,
				unit: "kk",
				discountable: false
			},
			"care-site": {
				label: "Ylläpito: verkkosivut",
				group: "care",
				kind: "monthly",
				unitCents: 3e3,
				unit: "kk",
				discountable: false
			},
			"care-shop": {
				label: "Ylläpito: verkkosivut ja verkkokauppa",
				group: "care",
				kind: "monthly",
				unitCents: 7e3,
				unit: "kk",
				discountable: false
			},
			"ugc-pack-1": {
				label: "UGC-videot, 1 video",
				group: "ugc",
				kind: "one-time",
				unitCents: 2e4,
				unit: "paketti",
				discountable: true
			},
			"ugc-pack-3": {
				label: "UGC-videot, 3 videota",
				group: "ugc",
				kind: "one-time",
				unitCents: 55e3,
				unit: "paketti",
				discountable: true
			},
			"ugc-pack-5": {
				label: "UGC-videot, 5 videota",
				group: "ugc",
				kind: "one-time",
				unitCents: 8e4,
				unit: "paketti",
				discountable: true
			},
			"ugc-daniel": {
				label: "Daniel esiintyy videolla",
				group: "ugc",
				kind: "one-time",
				unitCents: 5e3,
				unit: "video",
				discountable: true
			},
			"ugc-ad-rights": {
				label: "Mainosoikeudet 6 kk",
				group: "ugc",
				kind: "one-time",
				unitCents: 1e4,
				unit: "video",
				discountable: true
			},
			"collab-interview": {
				label: "Kaupallinen yhteistyö: Yrityshaastattelu – aloitusmaksu",
				group: "collab",
				kind: "one-time",
				unitCents: 25e3,
				unit: "video",
				discountable: true
			},
			"collab-destination": {
				label: "Kaupallinen yhteistyö: Kohde-esittely – aloitusmaksu",
				group: "collab",
				kind: "one-time",
				unitCents: 25e3,
				unit: "video",
				discountable: true
			},
			"collab-rights": {
				label: "Rinnakkaisjulkaisu- ja mainosoikeudet 6 kk",
				group: "collab",
				kind: "one-time",
				unitCents: 1e4,
				unit: "video",
				discountable: true
			}
		},
		ugcPackages: {
			1: "ugc-pack-1",
			3: "ugc-pack-3",
			5: "ugc-pack-5"
		},
		ugcSingleVideoCents: 2e4,
		limits: { extraLanguagesMax: 10 },
		collabPerformanceTiers: [
			{
				minViews: 0,
				feeCents: 0
			},
			{
				minViews: 2e4,
				feeCents: 1e4
			},
			{
				minViews: 5e4,
				feeCents: 2e4
			},
			{
				minViews: 7e4,
				feeCents: 3e4
			}
		],
		bundle: {
			id: "boost",
			label: "Kunnon boosti",
			discountBp: 2e3
		},
		meetingMinutes: {
			okkuva: 30,
			hades: 60,
			boost: 90
		}
	};
	/**
	* Backendin hyväksymät hinnastoversiot (TP-20). Hintamuutoksessa edellinen versio lisätään tähän
	* siirtymäajaksi (DEPLOYMENT.md §4.3) ja poistetaan seuraavana päivänä.
	*/
	var CATALOGS = { [CATALOG_VERSION]: CATALOG };
	var PATH_IDS = [
		"okkuva",
		"hades",
		"boost"
	];
	function isPathId(value) {
		return value === "okkuva" || value === "hades" || value === "boost";
	}
	/** Polun nimi käyttöliittymässä ja viesteissä. */
	var PATH_LABELS = {
		okkuva: "Okkuva – Digimarkkinointi",
		hades: "Hades Design – Verkkosivut",
		boost: "Kunnon boosti – Okkuva × Hades Design"
	};
	// src/domain/selection/defaults.ts
	/**
	* Oletusvalinta: ei yhtään maksullista palvelua (R-G13). Ainoa oletus on 0 €/kk korttimaksu,
	* joka hinnoitellaan vain, jos verkkokauppa valitaan (OP-14, TP-28).
	*/
	function defaultSelection() {
		return {
			website: {
				type: null,
				booking: false,
				shop: false,
				extraLanguages: 0,
				analytics: false
			},
			payments: {
				card: true,
				bank: false
			},
			care: false,
			ugc: {
				videos: 0,
				danielCount: 0,
				adRightsCount: 0
			},
			collab: {
				interview: {
					selected: false,
					rights: false
				},
				destination: {
					selected: false,
					rights: false
				}
			}
		};
	}
	var DEFAULT_SELECTION = defaultSelection();
	/** Syvä kopio (valinta on pieni, rakenteeltaan kiinteä objekti). */
	function cloneSelection(s) {
		return {
			website: { ...s.website },
			payments: { ...s.payments },
			care: s.care,
			ugc: { ...s.ugc },
			collab: {
				interview: { ...s.collab.interview },
				destination: { ...s.collab.destination }
			}
		};
	}
	/** Rakenteellinen yhtäsuuruus JSON-tyyppisille arvoille (V-08, testit). */
	function deepEqual(a, b) {
		if (a === b) return true;
		if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
		if (Array.isArray(a) !== Array.isArray(b)) return false;
		const ka = Object.keys(a);
		const kb = Object.keys(b);
		if (ka.length !== kb.length) return false;
		return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
	}
	// src/domain/selection/project.ts
	function pathHasWebsite(path) {
		return path !== "okkuva";
	}
	function pathHasOkkuva(path) {
		return path !== "hades";
	}
	function project(selection, path) {
		const d = defaultSelection();
		const out = cloneSelection(selection);
		if (!pathHasWebsite(path)) {
			out.website = d.website;
			out.payments = d.payments;
			out.care = d.care;
		} else if (!out.website.shop) out.payments = d.payments;
		if (!pathHasOkkuva(path)) {
			out.ugc = d.ugc;
			out.collab = d.collab;
		}
		return out;
	}
	// src/domain/selection/normalize.ts
	/**
	* Normalisointi (vain frontend, reducerin jälkeen) – PRICING_ENGINE.md §4.1, säännöt N-01…N-06.
	* Pitää tilan muodoltaan kelvollisena ja tuottaa ilmoituksen jokaisesta automaattisesta
	* muutoksesta (R-G13: ei huomaamattomia muutoksia). Backend ei normalisoi vaan hylkää (V-06/V-07).
	*/
	/** Ei-negatiivinen kokonaisluku; kaikki muu → 0. */
	function toCount(value) {
		return Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0;
	}
	function normalize(next, prev) {
		const s = cloneSelection(next);
		const notices = [];
		const daniel = toCount(s.ugc.danielCount);
		const rights = toCount(s.ugc.adRightsCount);
		if (s.ugc.videos === 0) {
			if (daniel > 0 || rights > 0) notices.push({ code: "UGC_ADDONS_REMOVED" });
			s.ugc.danielCount = 0;
			s.ugc.adRightsCount = 0;
		} else {
			s.ugc.danielCount = Math.min(daniel, s.ugc.videos);
			s.ugc.adRightsCount = Math.min(rights, s.ugc.videos);
			if (daniel > s.ugc.videos || rights > s.ugc.videos) notices.push({
				code: "UGC_ADDONS_CLAMPED",
				max: s.ugc.videos
			});
		}
		for (const choice of [s.collab.interview, s.collab.destination]) if (!choice.selected) choice.rights = false;
		s.website.extraLanguages = Math.min(toCount(s.website.extraLanguages), CATALOG.limits.extraLanguagesMax);
		if (prev && prev.care && s.care && prev.website.shop !== s.website.shop) notices.push({
			code: "CARE_TIER_CHANGED",
			tier: s.website.shop ? "shop" : "site"
		});
		return {
			selection: s,
			notices
		};
	}
	// src/domain/selection/validate.ts
	/**
	* Validointi – sama funktio selaimessa ja Apps Scriptissä (PRICING_ENGINE.md §4.2, V-01…V-13).
	*
	*  checkShape(value)        V-02…V-05, V-09: tuntematon syöte (backend, tallennus) → tyypitetty valinta
	*  validate(selection,path) V-01, V-06…V-08, V-10…V-13 + bundle-tila
	*/
	var isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
	var isBool = (v) => typeof v === "boolean";
	var isCount = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
	/** Tarkat avainjoukot (V-09): ei tuntemattomia, kaikki mukana. */
	var SHAPE = {
		"": [
			"website",
			"payments",
			"care",
			"ugc",
			"collab"
		],
		website: [
			"type",
			"booking",
			"shop",
			"extraLanguages",
			"analytics"
		],
		payments: ["card", "bank"],
		ugc: [
			"videos",
			"danielCount",
			"adRightsCount"
		],
		collab: ["interview", "destination"],
		"collab.interview": ["selected", "rights"],
		"collab.destination": ["selected", "rights"]
	};
	function sameKeys(obj, keys) {
		return Object.keys(obj).length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
	}
	/** Tarkistaa tuntemattoman arvon rakenteen ja arvot. Ei normalisoi. */
	function checkShape(value) {
		const errors = [];
		const shape = (obj, path) => {
			if (!isObject(obj) || !sameKeys(obj, SHAPE[path])) {
				errors.push({
					code: "SELECTION_SHAPE",
					field: path || "selection"
				});
				return false;
			}
			return true;
		};
		const value_ = (ok, field) => {
			if (!ok) errors.push({
				code: "INVALID_VALUE",
				field
			});
		};
		if (!shape(value, "")) return {
			ok: false,
			errors
		};
		const v = value;
		if (shape(v.website, "website")) {
			const w = v.website;
			value_(w.type === null || w.type === "one-page" || w.type === "multi-page", "website.type");
			value_(isBool(w.booking), "website.booking");
			value_(isBool(w.shop), "website.shop");
			value_(isBool(w.analytics), "website.analytics");
			value_(isCount(w.extraLanguages) && w.extraLanguages <= CATALOG.limits.extraLanguagesMax, "website.extraLanguages");
		}
		if (shape(v.payments, "payments")) {
			value_(isBool(v.payments.card), "payments.card");
			value_(isBool(v.payments.bank), "payments.bank");
		}
		value_(isBool(v.care), "care");
		if (shape(v.ugc, "ugc")) {
			const u = v.ugc;
			value_(u.videos === 0 || u.videos === 1 || u.videos === 3 || u.videos === 5, "ugc.videos");
			value_(isCount(u.danielCount), "ugc.danielCount");
			value_(isCount(u.adRightsCount), "ugc.adRightsCount");
		}
		if (shape(v.collab, "collab")) for (const t of ["interview", "destination"]) {
			const c = v.collab[t];
			if (shape(c, `collab.${t}`)) {
				value_(isBool(c.selected), `collab.${t}.selected`);
				value_(isBool(c.rights), `collab.${t}.rights`);
			}
		}
		return errors.length ? {
			ok: false,
			errors
		} : {
			ok: true,
			selection: value
		};
	}
	function hasOkkuvaService(s) {
		return s.ugc.videos > 0 || s.collab.interview.selected || s.collab.destination.selected;
	}
	function bundleStatus(s) {
		const websiteOk = s.website.type !== null;
		const okkuvaOk = hasOkkuvaService(s);
		return {
			websiteOk,
			okkuvaOk,
			eligible: websiteOk && okkuvaOk
		};
	}
	/** Liiketoimintasäännöt valinnalle, jonka muoto on jo tarkistettu (frontend: aina normalisoitu ja projisoitu). */
	function validate(selection, path) {
		const errors = [];
		const bundle = bundleStatus(selection);
		if (!isPathId(path)) return {
			valid: false,
			errors: [{ code: "INVALID_PATH" }],
			bundle
		};
		const p = path;
		const { ugc, collab } = selection;
		if (ugc.danielCount > ugc.videos || ugc.adRightsCount > ugc.videos) errors.push({ code: "UGC_ADDON_EXCEEDS_VIDEOS" });
		if (collab.interview.rights && !collab.interview.selected || collab.destination.rights && !collab.destination.selected) errors.push({ code: "RIGHTS_WITHOUT_VIDEO" });
		if (!deepEqual(selection, project(selection, p))) errors.push({ code: "SELECTION_NOT_PROJECTED" });
		if (p === "hades" && !bundle.websiteOk) errors.push({ code: "WEBSITE_TYPE_REQUIRED" });
		if (p === "okkuva" && !bundle.okkuvaOk) errors.push({ code: "OKKUVA_SERVICE_REQUIRED" });
		if (p === "boost") {
			if (!bundle.websiteOk) errors.push({ code: "BUNDLE_WEBSITE_REQUIRED" });
			if (!bundle.okkuvaOk) errors.push({ code: "BUNDLE_OKKUVA_REQUIRED" });
		}
		return {
			valid: errors.length === 0,
			errors,
			bundle
		};
	}
	/** Onko polulla valittuna yhtään palvelua (tyhjän tilan tunnistus). */
	function hasAnyService(selection, path) {
		const p = project(selection, path);
		return pathHasWebsite(path) && (p.website.type !== null || p.website.booking || p.website.shop || p.website.analytics || p.website.extraLanguages > 0 || p.care) || pathHasOkkuva(path) && hasOkkuvaService(p);
	}
	// src/domain/selection/codec.ts
	/**
	* URL-koodekki (STATE_MANAGEMENT.md §5.2): konfiguraattori- ja yhteenvetoreittien kysely kuvastaa
	* AKTIIVISEN polun valinnat. Oletusarvot jätetään pois, joten tyhjä valinta = puhdas URL.
	* Virheelliset arvot pudotetaan (ilmoitus), tuntemattomat parametrit ohitetaan hiljaa.
	*
	* Esimerkki P-B01: ?v=1&sivut=moni&kauppa=1&maksut=kortti,pankki&yllapito=1&ugc=3
	*/
	var CODEC_VERSION = "1";
	var OPEN_TARGETS = [
		"sivut",
		"lisat",
		"yllapito",
		"ugc",
		"yhteistyo"
	];
	var COLLAB_PARAM = {
		interview: "haastattelu",
		destination: "kohde"
	};
	/** Projisoidun valinnan kyselymerkkijono ilman '?'-merkkiä. Tyhjä = oletukset. */
	function encodeSelection(selection, path) {
		const s = project(selection, path);
		const params = [];
		if (pathHasWebsite(path)) {
			const w = s.website;
			if (w.type) params.push(["sivut", w.type === "one-page" ? "yksi" : "moni"]);
			if (w.booking) params.push(["ajanvaraus", "1"]);
			if (w.shop) params.push(["kauppa", "1"]);
			if (w.analytics) params.push(["analytiikka", "1"]);
			if (w.extraLanguages > 0) params.push(["kielet", String(w.extraLanguages)]);
			if (w.shop && !(s.payments.card && !s.payments.bank)) {
				const m = [s.payments.card && "kortti", s.payments.bank && "pankki"].filter(Boolean).join(",");
				params.push(["maksut", m || "ei"]);
			}
			if (s.care) params.push(["yllapito", "1"]);
		}
		if (pathHasOkkuva(path)) {
			const u = s.ugc;
			if (u.videos > 0) params.push(["ugc", String(u.videos)]);
			if (u.danielCount > 0) params.push(["daniel", String(u.danielCount)]);
			if (u.adRightsCount > 0) params.push(["mainosoikeudet", String(u.adRightsCount)]);
			for (const t of ["interview", "destination"]) {
				const c = s.collab[t];
				if (c.selected) params.push([COLLAB_PARAM[t], c.rights ? "oikeudet" : "1"]);
			}
		}
		if (!params.length) return "";
		return [["v", "1"], ...params].map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ",")}`).join("&");
	}
	var SELECTION_PARAMS = [
		"sivut",
		"ajanvaraus",
		"kauppa",
		"analytiikka",
		"kielet",
		"maksut",
		"yllapito",
		"ugc",
		"daniel",
		"mainosoikeudet",
		"haastattelu",
		"kohde"
	];
	var INT_RE = /^\d+$/;
	function decodeSelection(search, path) {
		const q = typeof search === "string" ? new URLSearchParams(search.replace(/^\?/, "")) : search;
		const openRaw = q.get("avaa");
		const open = OPEN_TARGETS.includes(openRaw) ? openRaw : null;
		const s = defaultSelection();
		const present = SELECTION_PARAMS.some((k) => q.has(k));
		if (!present || q.get("v") !== "1") return {
			hasSelection: false,
			selection: s,
			invalid: present,
			open
		};
		let invalid = false;
		const flag = (key) => {
			const v = q.get(key);
			if (v === null) return false;
			if (v === "1") return true;
			invalid = true;
			return false;
		};
		const count = (key, max) => {
			const v = q.get(key);
			if (v === null) return 0;
			if (!INT_RE.test(v) || Number(v) < 1) {
				invalid = true;
				return 0;
			}
			const n = Number(v);
			if (n > max) {
				invalid = true;
				return max;
			}
			return n;
		};
		if (pathHasWebsite(path)) {
			const sivut = q.get("sivut");
			if (sivut === "yksi") s.website.type = "one-page";
			else if (sivut === "moni") s.website.type = "multi-page";
			else if (sivut !== null) invalid = true;
			s.website.booking = flag("ajanvaraus");
			s.website.shop = flag("kauppa");
			s.website.analytics = flag("analytiikka");
			s.website.extraLanguages = count("kielet", CATALOG.limits.extraLanguagesMax);
			s.care = flag("yllapito");
			const maksut = q.get("maksut");
			if (maksut !== null) {
				const parts = maksut.split(",");
				if (!(parts.every((p) => p === "kortti" || p === "pankki") || maksut === "ei") || !s.website.shop) invalid = true;
				else s.payments = {
					card: parts.includes("kortti"),
					bank: parts.includes("pankki")
				};
			}
		}
		if (pathHasOkkuva(path)) {
			const ugc = q.get("ugc");
			if (ugc === "1" || ugc === "3" || ugc === "5") s.ugc.videos = Number(ugc);
			else if (ugc !== null) invalid = true;
			s.ugc.danielCount = count("daniel", 5);
			s.ugc.adRightsCount = count("mainosoikeudet", 5);
			if (s.ugc.danielCount > s.ugc.videos || s.ugc.adRightsCount > s.ugc.videos) {
				invalid = true;
				s.ugc.danielCount = Math.min(s.ugc.danielCount, s.ugc.videos);
				s.ugc.adRightsCount = Math.min(s.ugc.adRightsCount, s.ugc.videos);
			}
			for (const t of ["interview", "destination"]) {
				const v = q.get(COLLAB_PARAM[t]);
				if (v === "1" || v === "oikeudet") s.collab[t] = {
					selected: true,
					rights: v === "oikeudet"
				};
				else if (v !== null) invalid = true;
			}
		}
		return {
			hasSelection: true,
			selection: s,
			invalid,
			open
		};
	}
	/**
	* Yhdistää URL:sta dekoodatut aktiiviset osat ja tallennetut (lepäävät) osat (§5.4 kohdat 1–2).
	*/
	function mergeActive(stored, fromUrl, path) {
		const out = cloneSelection(stored);
		if (pathHasWebsite(path)) {
			out.website = { ...fromUrl.website };
			out.care = fromUrl.care;
			if (fromUrl.website.shop) out.payments = { ...fromUrl.payments };
		}
		if (pathHasOkkuva(path)) {
			out.ugc = { ...fromUrl.ugc };
			out.collab = {
				interview: { ...fromUrl.collab.interview },
				destination: { ...fromUrl.collab.destination }
			};
		}
		return out;
	}
	// src/domain/pricing/money.ts
	/**
	* Raha kokonaislukusentteinä, prosentit peruspisteinä (TP-06, PRICING_ENGINE.md §5, §8).
	* Ei Intl-riippuvuutta: tulos on identtinen selaimessa ja Apps Scriptissä.
	*/
	/** Sitova välilyönti (U+00A0): tuhaterotin ja euromerkin edessä. */
	var NBSP = "\xA0";
	/** Miinusmerkki (U+2212) alennuksille. */
	var MINUS = "−";
	/** round(cents × bp / 10 000), puolikkaat ylöspäin; ei-negatiivisille kokonaisluvuille. */
	function roundHalfUp(cents, bp) {
		return Math.floor((cents * bp + 5e3) / 1e4);
	}
	function groupThousands(digits) {
		return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\xA0");
	}
	/**
	* 164000 → "1 640 €", 18333 → "183,33 €", 0 → "0 €", −41000 → "−410 €".
	* Tasaeuroissa ei desimaaleja; muuten kaksi desimaalia pilkulla.
	*/
	function formatEuros(cents) {
		const sign = cents < 0 ? "−" : "";
		const abs = Math.abs(Math.trunc(cents));
		const euros = Math.floor(abs / 100);
		const rest = abs % 100;
		const decimals = rest === 0 ? "" : `,${String(rest).padStart(2, "0")}`;
		return `${sign}${groupThousands(String(euros))}${decimals} €`;
	}
	/** "1 640 € + alv" */
	function formatOneTime(cents) {
		return `${formatEuros(cents)} + alv`;
	}
	/** "95 €/kk + alv" */
	function formatMonthly(cents) {
		return `${formatEuros(cents)}/kk + alv`;
	}
	/** Ruudunlukijalle: 164000 → "1640 euroa" / 18333 → "183,33 euroa". */
	function spokenEuros(cents) {
		const abs = Math.abs(Math.trunc(cents));
		const euros = Math.floor(abs / 100);
		const rest = abs % 100;
		return `${euros}${rest ? `,${String(rest).padStart(2, "0")}` : ""} euroa`;
	}
	// src/domain/pricing/performanceFee.ts
	/**
	* Kaupallisen yhteistyön näyttöpohjainen lisälaskutus (R-O3, R-O4, PRICING_ENGINE.md §7).
	* Vain esimerkkilaskuria ja erittelyä varten – ei koskaan summata kertaluonteiseen hintaan.
	*/
	function tierRanges(catalog = CATALOG) {
		const tiers = catalog.collabPerformanceTiers;
		return tiers.map((t, index) => ({
			...t,
			index,
			maxViews: index < tiers.length - 1 ? tiers[index + 1].minViews - 1 : null
		}));
	}
	/** performanceFee(25 000) → taso 20 000–49 999, 10 000 snt. Virheellinen syöte → INVALID_VIEWS. */
	function performanceFee(views, catalog = CATALOG) {
		if (typeof views !== "number" || !Number.isInteger(views) || views < 0) return {
			ok: false,
			code: "INVALID_VIEWS"
		};
		const tier = [...tierRanges(catalog)].reverse().find((t) => views >= t.minViews);
		return {
			ok: true,
			tier,
			feeCents: tier.feeCents
		};
	}
	/** Suurin mahdollinen lisälaskutus per video. */
	function maxPerformanceFee(catalog = CATALOG) {
		return Math.max(...catalog.collabPerformanceTiers.map((t) => t.feeCents));
	}
	// src/domain/pricing/price.ts
	/**
	* Hinnoittelumoottori – puhdas funktio price(selection, path, catalog) → PriceBreakdown
	* (PRICING_ENGINE.md §5, §8). Ei Reactia, ei selain-API:a, ei aikaa, ei satunnaisuutta.
	*
	* Laskentajärjestys: (1) rivisummat → (2) alennuskelpoisten kertaluonteisten summa → (3) yksi
	* alennus koko summasta → (4) kertaluonteinen loppusumma → (5) kuukausimaksut erikseen ilman
	* alennusta → (6) ehdollinen lisälaskutus erikseen ilman alennusta.
	*/
	var COLLAB_LABELS = {
		interview: "Yrityshaastattelu",
		destination: "Kohde-esittely"
	};
	/** "1 video" / "3 videota". */
	function videosLabel(n) {
		return n === 1 ? "1 video" : `${n} videota`;
	}
	/** "1 lisäkieli" / "2 lisäkieltä". */
	function languagesLabel(n) {
		return n === 1 ? "1 lisäkieli" : `${n} lisäkieltä`;
	}
	function price(selection, path, catalog = CATALOG) {
		const p = project(selection, path);
		const oneTimeLines = [];
		const monthlyLines = [];
		const line = (itemId, group, quantity, opts = {}) => {
			var _opts$id, _opts$label;
			const item = catalog.items[itemId];
			const l = {
				id: (_opts$id = opts.id) !== null && _opts$id !== void 0 ? _opts$id : itemId,
				itemId,
				label: (_opts$label = opts.label) !== null && _opts$label !== void 0 ? _opts$label : item.label,
				group,
				kind: item.kind,
				quantity,
				unitCents: item.unitCents,
				totalCents: item.unitCents * quantity,
				discountable: item.discountable
			};
			(item.kind === "monthly" ? monthlyLines : oneTimeLines).push(l);
		};
		const website = pathHasWebsite(path);
		const okkuva = pathHasOkkuva(path);
		if (website) {
			const w = p.website;
			if (w.type) line(w.type === "one-page" ? "site-one-page" : "site-multi-page", "website", 1);
			if (w.booking) line("addon-booking", "website", 1);
			if (w.shop) line("addon-shop", "website", 1);
			if (w.extraLanguages > 0) line("addon-language", "website", w.extraLanguages, { label: `${catalog.items["addon-language"].label} · ${languagesLabel(w.extraLanguages)}` });
			if (w.analytics) line("addon-analytics", "website", 1);
		}
		if (okkuva) {
			const u = p.ugc;
			if (u.videos !== 0) line(catalog.ugcPackages[u.videos], "okkuva", 1);
			if (u.danielCount > 0) line("ugc-daniel", "okkuva", u.danielCount, { label: `Daniel esiintyy · ${videosLabel(u.danielCount)}` });
			if (u.adRightsCount > 0) line("ugc-ad-rights", "okkuva", u.adRightsCount, { label: `Mainosoikeudet 6 kk · ${videosLabel(u.adRightsCount)}` });
			for (const t of ["interview", "destination"]) {
				const c = p.collab[t];
				if (!c.selected) continue;
				line(t === "interview" ? "collab-interview" : "collab-destination", "okkuva", 1);
				if (c.rights) line("collab-rights", "okkuva", 1, {
					id: `collab-rights:${t}`,
					label: `${catalog.items["collab-rights"].label} · ${COLLAB_LABELS[t]}`
				});
			}
		}
		if (website) {
			if (p.care) line(p.website.shop ? "care-shop" : "care-site", "monthly", 1);
			if (p.website.shop) {
				if (p.payments.card) line("pay-card", "monthly", 1);
				if (p.payments.bank) line("pay-bank", "monthly", 1);
			}
		}
		const sum = (lines) => lines.reduce((acc, l) => acc + l.totalCents, 0);
		const subtotalCents = sum(oneTimeLines);
		const discountableCents = sum(oneTimeLines.filter((l) => l.discountable));
		const bundle = bundleStatus(p);
		const applied = path === "boost" && bundle.eligible;
		const amountCents = applied ? roundHalfUp(discountableCents, catalog.bundle.discountBp) : 0;
		const videos = okkuva ? ["interview", "destination"].filter((t) => p.collab[t].selected).map((t) => ({
			type: t,
			label: COLLAB_LABELS[t],
			tiers: catalog.collabPerformanceTiers
		})) : [];
		const notes = [];
		if (website && (p.website.type !== null || p.website.booking || p.website.shop || p.website.analytics || p.website.extraLanguages > 0 || p.care) && !p.care) notes.push("HOSTING_SEPARATE", "DOMAIN_CUSTOMER");
		if (website && p.website.shop) {
			notes.push("PAYMENT_FEES_SEPARATE");
			if (!p.payments.card && !p.payments.bank) notes.push("NO_PAYMENT_METHOD");
		}
		return {
			catalogVersion: catalog.version,
			path,
			oneTime: {
				lines: oneTimeLines,
				subtotalCents,
				discountableCents,
				discount: {
					applied,
					rateBp: catalog.bundle.discountBp,
					amountCents
				},
				totalCents: subtotalCents - amountCents
			},
			monthly: {
				lines: monthlyLines,
				totalCents: sum(monthlyLines)
			},
			contingent: {
				videos,
				maxTotalCents: videos.length * maxPerformanceFee(catalog)
			},
			notes,
			bundle,
			meetingMinutes: catalog.meetingMinutes[path]
		};
	}
	/** Videokohtainen hinta ja säästö yksittäisvideoihin verrattuna (R-O13) – vain esitystä varten. */
	function ugcPackageEconomics(videos, catalog = CATALOG) {
		const packCents = catalog.items[catalog.ugcPackages[videos]].unitCents;
		return {
			packCents,
			perVideoCents: Math.floor(packCents / videos),
			savingCents: videos * catalog.ugcSingleVideoCents - packCents
		};
	}
	/**
	* Kunnon boostin laskettu säästö samoilla valinnoilla (ristiinmyynti, TP-09): lepäävät valinnat
	* mukaan lukien. 0, jos bundle-ehdot eivät täyty.
	*/
	function boostSaving(selection, catalog = CATALOG) {
		return price(selection, "boost", catalog).oneTime.discount.amountCents;
	}
	// src/domain/selection/describe.ts
	function describeSelection(selection, path) {
		const s = project(selection, path);
		const items = [];
		if (pathHasWebsite(path)) {
			const w = s.website;
			if (w.type) items.push({
				key: "website-type",
				label: w.type === "one-page" ? "Yksisivuiset verkkosivut" : "Monisivuiset verkkosivut"
			});
			if (w.booking) items.push({
				key: "booking",
				label: "Ajanvarauskalenteri"
			});
			if (w.shop) items.push({
				key: "shop",
				label: "Verkkokauppa"
			});
			if (w.extraLanguages > 0) items.push({
				key: "languages",
				label: `Monikielisyys, ${languagesLabel(w.extraLanguages)}`
			});
			if (w.analytics) items.push({
				key: "analytics",
				label: "Analytiikka"
			});
			if (s.care) items.push({
				key: "care",
				label: "Ylläpito"
			});
		}
		if (pathHasOkkuva(path)) {
			const u = s.ugc;
			if (u.videos > 0) items.push({
				key: "ugc",
				label: u.videos === 1 ? "1 UGC-video" : `${u.videos} UGC-videota`
			});
			if (u.danielCount > 0) items.push({
				key: "ugc-daniel",
				label: `Daniel esiintyy, ${videosLabel(u.danielCount)}`
			});
			if (u.adRightsCount > 0) items.push({
				key: "ugc-ad-rights",
				label: `Mainosoikeudet, ${videosLabel(u.adRightsCount)}`
			});
			if (s.collab.interview.selected) items.push({
				key: "collab-interview",
				label: `Yrityshaastattelu${s.collab.interview.rights ? " + oikeudet" : ""}`
			});
			if (s.collab.destination.selected) items.push({
				key: "collab-destination",
				label: `Kohde-esittely${s.collab.destination.rights ? " + oikeudet" : ""}`
			});
		}
		return items;
	}
	/** Polunvaihdossa aktivoituvat ja lepäämään jäävät valinnat (TP-09). */
	function pathSwitchDiff(selection, from, to) {
		const a = describeSelection(selection, from);
		const b = describeSelection(selection, to);
		const keysA = new Set(a.map((i) => i.key));
		const keysB = new Set(b.map((i) => i.key));
		return {
			activated: b.filter((i) => !keysA.has(i.key)),
			parked: a.filter((i) => !keysB.has(i.key))
		};
	}
	/** Lepäävät (toisen polun) valinnat, jotka eivät näy tämän polun hinnassa. */
	function restingItems(selection, path) {
		return pathSwitchDiff(selection, path, "boost").activated;
	}
	// src/domain/booking/booking.ts
	/**
	* Palaveripyynnön aikamalli ja säännöt (BOOKING_REQUEST.md §2–§5, TP-17, OP-18, OP-19, OP-27).
	*
	* Päivämäärä = siviilipäivä 'YYYY-MM-DD', aloitusaika 'HH:00' – aina Suomen seinäkelloaikaa.
	* "Tänään Helsingissä" annetaan parametrina (selain: Intl, Apps Script: Utilities.formatDate),
	* joten säännöt ovat deterministisiä ja identtisiä molemmissa ympäristöissä. Päivälaskenta
	* tehdään Date.UTC-muodossa → riippumaton laitteen aikavyöhykkeestä ja kesäajasta.
	*/
	var BOOKING_RULES = {
		timeZone: "Europe/Helsinki",
		firstDayOffset: 1,
		lastDayOffset: 30,
		/** 0 = sunnuntai. Pyhäpäiviä ei estetä (OP-18). */
		closedWeekdays: [0],
		startHours: [
			8,
			9,
			10,
			11,
			12,
			13,
			14,
			15,
			16,
			17,
			18
		]
	};
	var DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
	var TIME_RE = /^(\d{2}):(\d{2})$/;
	var pad = (n) => String(n).padStart(2, "0");
	/** 'YYYY-MM-DD' → { y, m, d }, tai null jos muoto tai päivä ei ole olemassa (esim. 2026-02-30). */
	function parseDate(value) {
		if (typeof value !== "string") return null;
		const match = DATE_RE.exec(value);
		if (!match) return null;
		const [y, m, d] = [
			Number(match[1]),
			Number(match[2]),
			Number(match[3])
		];
		const t = new Date(Date.UTC(y, m - 1, d));
		if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
		return {
			y,
			m,
			d
		};
	}
	function toDate(value) {
		const p = parseDate(value);
		if (!p) throw new Error(`Virheellinen päivämäärä: ${value}`);
		return new Date(Date.UTC(p.y, p.m - 1, p.d));
	}
	function fromDate(t) {
		return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
	}
	function addDays(date, n) {
		const t = toDate(date);
		t.setUTCDate(t.getUTCDate() + n);
		return fromDate(t);
	}
	/** 0 = sunnuntai … 6 = lauantai. */
	function weekday(date) {
		return toDate(date).getUTCDay();
	}
	/** Kuukauden ensimmäinen päivä 'YYYY-MM-01'. */
	function monthStart(date) {
		return `${date.slice(0, 7)}-01`;
	}
	function addMonths(monthStartDate, n) {
		const t = toDate(monthStartDate);
		return fromDate(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + n, 1)));
	}
	function daysInMonth(monthStartDate) {
		const t = toDate(monthStartDate);
		return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
	}
	function bookingWindow(today) {
		const dates = [];
		for (let i = BOOKING_RULES.firstDayOffset; i <= BOOKING_RULES.lastDayOffset; i++) {
			const date = addDays(today, i);
			const closed = BOOKING_RULES.closedWeekdays.includes(weekday(date));
			dates.push(closed ? {
				date,
				selectable: false,
				reason: "sunday"
			} : {
				date,
				selectable: true
			});
		}
		const selectable = dates.filter((d) => d.selectable);
		return {
			first: selectable[0].date,
			last: selectable[selectable.length - 1].date,
			dates
		};
	}
	/** ['08:00', …, '18:00'] */
	function startTimes() {
		return BOOKING_RULES.startHours.map((h) => `${pad(h)}:00`);
	}
	/** meetingEnd('18:00', 90) → '19:30'. */
	function meetingEnd(time, minutes) {
		const [h, m] = time.split(":").map(Number);
		const total = h * 60 + m + minutes;
		return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
	}
	/** Sama tarkistus selaimessa ja backendissä (R-M11). */
	function validateSlot(slot, today, path) {
		if (path !== void 0 && !isPathId(path)) return {
			ok: false,
			code: "SLOT_FORMAT"
		};
		if (typeof slot !== "object" || slot === null) return {
			ok: false,
			code: "SLOT_FORMAT"
		};
		const { date, time } = slot;
		if (!parseDate(date) || typeof time !== "string" || !TIME_RE.test(time)) return {
			ok: false,
			code: "SLOT_FORMAT"
		};
		const [h, m] = time.split(":").map(Number);
		if (m !== 0 || !BOOKING_RULES.startHours.includes(h)) return {
			ok: false,
			code: "SLOT_TIME"
		};
		const d = date;
		if (d < addDays(today, BOOKING_RULES.firstDayOffset)) return {
			ok: false,
			code: "SLOT_TOO_SOON"
		};
		if (d > addDays(today, BOOKING_RULES.lastDayOffset)) return {
			ok: false,
			code: "SLOT_TOO_LATE"
		};
		if (BOOKING_RULES.closedWeekdays.includes(weekday(d))) return {
			ok: false,
			code: "SLOT_SUNDAY"
		};
		return { ok: true };
	}
	var WEEKDAYS_SHORT = [
		"su",
		"ma",
		"ti",
		"ke",
		"to",
		"pe",
		"la"
	];
	var WEEKDAYS_LONG = [
		"sunnuntai",
		"maanantai",
		"tiistai",
		"keskiviikko",
		"torstai",
		"perjantai",
		"lauantai"
	];
	var MONTHS_NOMINATIVE = [
		"tammikuu",
		"helmikuu",
		"maaliskuu",
		"huhtikuu",
		"toukokuu",
		"kesäkuu",
		"heinäkuu",
		"elokuu",
		"syyskuu",
		"lokakuu",
		"marraskuu",
		"joulukuu"
	];
	var MONTHS_PARTITIVE = [
		"tammikuuta",
		"helmikuuta",
		"maaliskuuta",
		"huhtikuuta",
		"toukokuuta",
		"kesäkuuta",
		"heinäkuuta",
		"elokuuta",
		"syyskuuta",
		"lokakuuta",
		"marraskuuta",
		"joulukuuta"
	];
	/** '10:00' → '10.00', '09:00' → '9.00'. */
	function formatTime(time) {
		const [h, m] = time.split(":");
		return `${Number(h)}.${m}`;
	}
	/** '10.00–11.30' */
	function formatTimeRange(time, minutes) {
		return `${formatTime(time)}–${formatTime(meetingEnd(time, minutes))}`;
	}
	/** '16.12.2026' */
	function formatDateNumeric(date) {
		const p = parseDate(date);
		return `${p.d}.${p.m}.${p.y}`;
	}
	/** '16. joulukuuta 2026' */
	function formatDateLong(date) {
		const p = parseDate(date);
		return `${p.d}. ${MONTHS_PARTITIVE[p.m - 1]} ${p.y}`;
	}
	/** 'ke 16.12.2026 klo 10.00–11.30' */
	function formatSlotShort(slot, minutes) {
		return `${WEEKDAYS_SHORT[weekday(slot.date)]} ${formatDateNumeric(slot.date)} klo ${formatTimeRange(slot.time, minutes)}`;
	}
	/** 'keskiviikko 16. joulukuuta 2026 klo 10.00–11.30 (Suomen aikaa)' */
	function formatSlotLong(slot, minutes) {
		return `${WEEKDAYS_LONG[weekday(slot.date)]} ${formatDateLong(slot.date)} klo ${formatTimeRange(slot.time, minutes)} (Suomen aikaa)`;
	}
	/** Sähköpostin otsikkoon: 'ke 16.12. klo 10.00' */
	function formatSlotSubject(slot) {
		const p = parseDate(slot.date);
		return `${WEEKDAYS_SHORT[weekday(slot.date)]} ${p.d}.${p.m}. klo ${formatTime(slot.time)}`;
	}
	function meetingMinutesFor(path) {
		return CATALOG.meetingMinutes[path];
	}
	// src/domain/submission/submission.ts
	var CONTACT_TOPICS = [
		"custom-video",
		"series-sponsorship",
		"other"
	];
	var TOPIC_LABELS = {
		"custom-video": "Räätälöity videotuotanto",
		"series-sponsorship": "Videosarjan sponsorointi",
		other: "Muu asia"
	};
	var FIELD_LIMITS = {
		company: {
			min: 2,
			max: 120
		},
		name: {
			min: 2,
			max: 80
		},
		email: { max: 120 },
		phone: {
			min: 6,
			max: 30,
			minDigits: 6
		},
		website: { max: 200 },
		message: { max: 2e3 },
		contactMessage: {
			min: 10,
			max: 2e3
		}
	};
	/** Poistaa ohjausmerkit (paitsi rivinvaihdot viestissä) ja turhat välit reunoilta. */
	var CONTROL_MULTILINE = /[\u0000-\u0009\u000b-\u001f\u007f]/g;
	var CONTROL_SINGLE = /[\u0000-\u001f\u007f]/g;
	function cleanText(value, multiline = false) {
		if (typeof value !== "string") return "";
		return (multiline ? value.replace(/\r\n?/g, "\n").replace(CONTROL_MULTILINE, "") : value.replace(CONTROL_SINGLE, " ")).replace(/[ \t]+/g, (m) => multiline ? m : " ").trim();
	}
	var EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
	var PHONE_RE = /^[0-9+\-() ]+$/;
	var HOST_RE = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
	function isEmail(value) {
		return EMAIL_RE.test(value);
	}
	/**
	* Nykyisen sivuston osoite: https://… tai pelkkä verkkotunnus → normalisoitu https://-muoto.
	* null = virheellinen. Ei URL-rajapintaa (puuttuu Apps Scriptistä).
	*/
	function normalizeWebsite(value) {
		var _m$, _m$2;
		const v = value.trim();
		if (!v) return "";
		const m = /^(https?:\/\/)?([^/?#\s]+)([/?#]\S*)?$/i.exec(v);
		if (!m) return null;
		const host = m[2];
		if (host.includes("@") || !HOST_RE.test(host)) return null;
		const rest = (_m$ = m[3]) !== null && _m$ !== void 0 ? _m$ : "";
		return `${((_m$2 = m[1]) !== null && _m$2 !== void 0 ? _m$2 : "https://").toLowerCase()}${host.toLowerCase()}${rest === "/" ? "" : rest}`;
	}
	function lengthCheck(value, min, max, required) {
		if (!value) return required ? "REQUIRED" : void 0;
		if (value.length < min) return "TOO_SHORT";
		if (value.length > max) return "TOO_LONG";
	}
	function phoneCheck(value, required) {
		if (!value) return required ? "REQUIRED" : void 0;
		const digits = value.replace(/\D/g, "").length;
		if (value.length > FIELD_LIMITS.phone.max) return "TOO_LONG";
		if (!PHONE_RE.test(value) || digits < FIELD_LIMITS.phone.minDigits || value.length < FIELD_LIMITS.phone.min) return "INVALID_PHONE";
	}
	function emailCheck(value) {
		if (!value) return "REQUIRED";
		if (value.length > FIELD_LIMITS.email.max) return "TOO_LONG";
		return isEmail(value) ? void 0 : "INVALID_EMAIL";
	}
	var compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, v]) => v !== void 0));
	/** Palaveripyynnön yhteystiedot: 4 pakollista + 2 valinnaista (R-M9, R-M10, TP-32). */
	function validateContact(input) {
		const raw = typeof input === "object" && input !== null ? input : {};
		const value = {
			company: cleanText(raw.company),
			name: cleanText(raw.name),
			email: cleanText(raw.email).toLowerCase(),
			phone: cleanText(raw.phone),
			website: cleanText(raw.website),
			message: cleanText(raw.message, true)
		};
		const site = normalizeWebsite(value.website);
		const errors = compact({
			company: lengthCheck(value.company, FIELD_LIMITS.company.min, FIELD_LIMITS.company.max, true),
			name: lengthCheck(value.name, FIELD_LIMITS.name.min, FIELD_LIMITS.name.max, true),
			email: emailCheck(value.email),
			phone: phoneCheck(value.phone, true),
			website: value.website.length > FIELD_LIMITS.website.max ? "TOO_LONG" : site === null ? "INVALID_URL" : void 0,
			message: value.message.length > FIELD_LIMITS.message.max ? "TOO_LONG" : void 0
		});
		if (site) value.website = site;
		return {
			ok: Object.keys(errors).length === 0,
			errors,
			value
		};
	}
	/** Muu yhteydenotto (kind: contact, TP-22): aihe, nimi, sähköposti, valinnainen yritys ja puhelin, viesti 10–2 000. */
	function validateContactMessage(input) {
		const raw = typeof input === "object" && input !== null ? input : {};
		const topic = CONTACT_TOPICS.includes(raw.topic) ? raw.topic : null;
		const value = {
			topic: topic !== null && topic !== void 0 ? topic : "other",
			name: cleanText(raw.name),
			company: cleanText(raw.company),
			email: cleanText(raw.email).toLowerCase(),
			phone: cleanText(raw.phone),
			message: cleanText(raw.message, true)
		};
		const errors = compact({
			topic: topic ? void 0 : raw.topic === void 0 || raw.topic === "" ? "REQUIRED" : "INVALID_OPTION",
			name: lengthCheck(value.name, FIELD_LIMITS.name.min, FIELD_LIMITS.name.max, true),
			company: lengthCheck(value.company, FIELD_LIMITS.company.min, FIELD_LIMITS.company.max, false),
			email: emailCheck(value.email),
			phone: phoneCheck(value.phone, false),
			message: lengthCheck(value.message, FIELD_LIMITS.contactMessage.min, FIELD_LIMITS.contactMessage.max, true)
		});
		return {
			ok: Object.keys(errors).length === 0,
			errors,
			value
		};
	}
	var CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
	/** randomInts: viisi kokonaislukua (0–31 käytetään modulo 32). */
	function formatRequestId(today, randomInts) {
		return `OKH-${today.replace(/-/g, "").slice(2)}-${randomInts.slice(0, 5).map((n) => CROCKFORD[Math.abs(Math.trunc(n)) % 32]).join("")}`;
	}
	function isRequestId(value) {
		return typeof value === "string" && /^OKH-\d{6}-[0-9A-HJKMNP-TV-Z]{5}$/.test(value);
	}
	var REQUEST_SCHEMA = 1;
	var MAX_BODY_BYTES = 2e4;
	var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
	var UTM_RE = /^[a-z0-9_-]{1,50}$/;
	var HOST_ONLY_RE = /^[a-z0-9.-]{0,253}$/i;
	var PATH_RE = /^\/[a-z0-9/_-]{0,80}$/i;
	/** Siivoaa alkuperämetatiedon (taso 0, ei henkilötietoja – STATE_MANAGEMENT.md §5.1). */
	function sanitizeMeta(input) {
		const m = typeof input === "object" && input !== null ? input : {};
		const utmIn = typeof m.utm === "object" && m.utm !== null ? m.utm : {};
		const utm = {};
		for (const key of [
			"source",
			"medium",
			"campaign"
		]) {
			const v = typeof utmIn[key] === "string" ? utmIn[key].toLowerCase() : "";
			if (UTM_RE.test(v)) utm[key] = v;
		}
		const num = (v, max) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(Math.trunc(v), max) : 0;
		const str = (v, re) => typeof v === "string" && re.test(v) ? v : "";
		return {
			elapsedMs: num(m.elapsedMs, 864e5),
			landingPath: str(m.landingPath, PATH_RE),
			referrerHost: str(m.referrerHost, HOST_ONLY_RE).toLowerCase(),
			utm,
			pathSwitches: num(m.pathSwitches, 99)
		};
	}
	/** Jäsentää ja tarkistaa pyynnön rungon (vaihe 1). */
	function parseEnvelope(raw) {
		if (typeof raw !== "string" || raw.length === 0 || raw.length > 2e4) return {
			ok: false,
			code: "BAD_REQUEST"
		};
		let data;
		try {
			data = JSON.parse(raw);
		} catch {
			return {
				ok: false,
				code: "BAD_REQUEST"
			};
		}
		if (typeof data !== "object" || data === null || Array.isArray(data)) return {
			ok: false,
			code: "BAD_REQUEST"
		};
		const d = data;
		if (d.kind !== "booking" && d.kind !== "contact") return {
			ok: false,
			code: "BAD_REQUEST"
		};
		if (d.schema !== 1) return {
			ok: false,
			code: "BAD_REQUEST"
		};
		if (typeof d.submissionId !== "string" || !UUID_RE.test(d.submissionId)) return {
			ok: false,
			code: "BAD_REQUEST"
		};
		if (typeof d.turnstileToken !== "string" || d.turnstileToken.length > 4096) return {
			ok: false,
			code: "BAD_REQUEST"
		};
		const hp = typeof d.hp === "string" ? d.hp : "";
		return {
			ok: true,
			envelope: {
				kind: d.kind,
				schema: 1,
				submissionId: d.submissionId.toLowerCase(),
				hp,
				turnstileToken: d.turnstileToken,
				meta: sanitizeMeta(d.meta),
				body: d
			}
		};
	}
	exports.BOOKING_RULES = BOOKING_RULES;
	exports.CATALOG = CATALOG;
	exports.CATALOGS = CATALOGS;
	exports.CATALOG_VERSION = CATALOG_VERSION;
	exports.CODEC_VERSION = CODEC_VERSION;
	exports.COLLAB_LABELS = COLLAB_LABELS;
	exports.CONTACT_TOPICS = CONTACT_TOPICS;
	exports.CROCKFORD = CROCKFORD;
	exports.DEFAULT_SELECTION = DEFAULT_SELECTION;
	exports.FIELD_LIMITS = FIELD_LIMITS;
	exports.MAX_BODY_BYTES = MAX_BODY_BYTES;
	exports.MINUS = MINUS;
	exports.MONTHS_NOMINATIVE = MONTHS_NOMINATIVE;
	exports.NBSP = NBSP;
	exports.OPEN_TARGETS = OPEN_TARGETS;
	exports.PATH_IDS = PATH_IDS;
	exports.PATH_LABELS = PATH_LABELS;
	exports.REQUEST_SCHEMA = REQUEST_SCHEMA;
	exports.TOPIC_LABELS = TOPIC_LABELS;
	exports.WEEKDAYS_LONG = WEEKDAYS_LONG;
	exports.WEEKDAYS_SHORT = WEEKDAYS_SHORT;
	exports.addDays = addDays;
	exports.addMonths = addMonths;
	exports.bookingWindow = bookingWindow;
	exports.boostSaving = boostSaving;
	exports.bundleStatus = bundleStatus;
	exports.checkShape = checkShape;
	exports.cleanText = cleanText;
	exports.cloneSelection = cloneSelection;
	exports.daysInMonth = daysInMonth;
	exports.decodeSelection = decodeSelection;
	exports.deepEqual = deepEqual;
	exports.defaultSelection = defaultSelection;
	exports.describeSelection = describeSelection;
	exports.encodeSelection = encodeSelection;
	exports.formatDateLong = formatDateLong;
	exports.formatDateNumeric = formatDateNumeric;
	exports.formatEuros = formatEuros;
	exports.formatMonthly = formatMonthly;
	exports.formatOneTime = formatOneTime;
	exports.formatRequestId = formatRequestId;
	exports.formatSlotLong = formatSlotLong;
	exports.formatSlotShort = formatSlotShort;
	exports.formatSlotSubject = formatSlotSubject;
	exports.formatTime = formatTime;
	exports.formatTimeRange = formatTimeRange;
	exports.hasAnyService = hasAnyService;
	exports.hasOkkuvaService = hasOkkuvaService;
	exports.isEmail = isEmail;
	exports.isPathId = isPathId;
	exports.isRequestId = isRequestId;
	exports.languagesLabel = languagesLabel;
	exports.maxPerformanceFee = maxPerformanceFee;
	exports.meetingEnd = meetingEnd;
	exports.meetingMinutesFor = meetingMinutesFor;
	exports.mergeActive = mergeActive;
	exports.monthStart = monthStart;
	exports.normalize = normalize;
	exports.normalizeWebsite = normalizeWebsite;
	exports.parseDate = parseDate;
	exports.parseEnvelope = parseEnvelope;
	exports.pathHasOkkuva = pathHasOkkuva;
	exports.pathHasWebsite = pathHasWebsite;
	exports.pathSwitchDiff = pathSwitchDiff;
	exports.performanceFee = performanceFee;
	exports.price = price;
	exports.project = project;
	exports.restingItems = restingItems;
	exports.roundHalfUp = roundHalfUp;
	exports.sanitizeMeta = sanitizeMeta;
	exports.spokenEuros = spokenEuros;
	exports.startTimes = startTimes;
	exports.tierRanges = tierRanges;
	exports.toCount = toCount;
	exports.ugcPackageEconomics = ugcPackageEconomics;
	exports.validate = validate;
	exports.validateContact = validateContact;
	exports.validateContactMessage = validateContactMessage;
	exports.validateSlot = validateSlot;
	exports.videosLabel = videosLabel;
	exports.weekday = weekday;
	return exports;
})({});
var OKKUVA_CORE_HASH = '0bec8035e0d69ed89957866be2e5a37f748f2a2c17e6663361d99fdb97c4176f';
