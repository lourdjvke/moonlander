window.EXPLORE_COMPONENTS = window.EXPLORE_COMPONENTS || {};

window.EXPLORE_COMPONENTS['flag'] = {
  title: 'Flag phone field',
  meta: 'Inputs · WebGL cloth flag & international formatter',
  cat: 'inputs',
  spanWide: true,
  html: `<div class="ul-flag-field" data-pole="false">
  <div class="ul-flag-tray">
    <div class="ul-flag-row">
      <button type="button" class="ul-flag-country" aria-haspopup="listbox" aria-expanded="false" aria-label="United States. Choose another country">
        <span class="ul-flag-box" style="width:48px;height:36px">
          <canvas class="ul-flag-cloth" style="left:-12px;top:-15px;width:78px;height:66px" aria-hidden="true"></canvas>
        </span>
        <svg class="ul-flag-chevron" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m3.5 5.25 3.5 3.5 3.5-3.5" />
        </svg>
      </button>
      <span class="ul-flag-number">
        <input class="ul-flag-input" type="tel" inputmode="tel" autocomplete="tel" spellcheck="false" aria-label="Phone number" />
        <span class="ul-flag-ink" aria-hidden="true">
          <span class="ul-flag-hint">Phone number</span>
          <span class="ul-flag-glyphs"></span>
          <span class="ul-flag-ghosts"></span>
          <span class="ul-flag-caret"><i></i></span>
        </span>
      </span>
      <span class="ul-flag-ok" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
          <path pathLength="1" d="M6.5 13.6 11 18l8.6-9.8" />
        </svg>
      </span>
    </div>
    <div class="ul-flag-panel" hidden>
      <label class="ul-flag-search">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
          <circle cx="8" cy="8" r="5.25" />
          <path d="m12 12 3.5 3.5" />
        </svg>
        <input type="text" role="combobox" aria-expanded="true" aria-label="Search countries" placeholder="Search countries" spellcheck="false" autocomplete="off" />
      </label>
      <div class="ul-flag-list" role="listbox" aria-label="Countries">
        <div class="ul-flag-rows">
          <span class="ul-flag-glow" aria-hidden="true"></span>
        </div>
        <p class="ul-flag-none" hidden>No country by that name</p>
      </div>
    </div>
  </div>
  <span class="ul-flag-said" aria-live="polite">United States</span>
</div>`,
  css: `.ul-flag-field {
  --ink: var(--phone-ink, #111113);
  --ink-2: var(--phone-ink-2, #8d8d96);
  --ink-3: var(--phone-ink-3, #a6a6ae);
  --tray: var(--phone-tray, #f1f1f3);
  --lift: var(--phone-lift, #fff);
  --press: var(--phone-press, rgba(17, 17, 19, .045));
  --spring: linear(0, 0.0236, 0.0855, 0.1735, 0.2771, 0.3878, 0.4988, 0.6052, 0.7031, 0.7903, 0.8655, 0.9282, 0.9788, 1.0178, 1.0464, 1.0658, 1.0775, 1.0828, 1.0831, 1.0796, 1.0733, 1.0652, 1.0562, 1.0469, 1.0378, 1.0292, 1.0214, 1.0145, 1.0087, 1.004, 1.0002, 0.9973, 0.9953, 0.994, 0.9933, 0.993, 0.9932, 0.9936, 0.9942, 0.9949, 0.9957, 0.9964, 0.9972, 0.9979, 1);
  --snap: linear(0, 0.0183, 0.066, 0.1338, 0.2142, 0.3009, 0.3895, 0.4762, 0.5586, 0.6348, 0.704, 0.7654, 0.819, 0.8649, 0.9036, 0.9356, 0.9614, 0.9819, 0.9977, 1.0094, 1.0178, 1.0233, 1.0266, 1.0282, 1.0283, 1.0274, 1.0258, 1.0237, 1.0213, 1.0188, 1.0163, 1.0139, 1.0116, 1.0096, 1.0077, 1.006, 1.0046, 1.0034, 1.0024, 1.0015, 1.0008, 1.0003, 0.9999, 0.9996, 1);
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 484px;
  max-width: 100%;
  height: 84px;
  color: var(--ink);
  font-family: "Inter Tight", ui-sans-serif, system-ui, sans-serif;
  font-size: 26px;
  font-weight: 500;
  line-height: 84px;
  letter-spacing: -.3px;
  font-variant-numeric: tabular-nums;
  font-kerning: none;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
.ul-flag-field *, .ul-flag-field *::before, .ul-flag-field *::after { box-sizing: border-box; }
.ul-flag-tray {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 84px;
  border-radius: 28px;
  background: var(--tray);
  overflow: clip;
  transition: height .44s var(--snap), box-shadow .3s ease;
}
.ul-flag-field[data-open] .ul-flag-tray {
  height: 406px;
  box-shadow: 0 1px 2px rgba(16, 16, 28, .05), 0 14px 28px -14px rgba(16, 16, 28, .16), 0 36px 70px -30px rgba(16, 16, 28, .26);
  transition: height .52s var(--snap), box-shadow .3s ease;
}
.ul-flag-row { display: flex; align-items: center; height: 84px; padding: 0 24px 0 18px; cursor: text; }
.ul-flag-country {
  display: flex;
  flex: none;
  align-items: center;
  gap: 9px;
  height: 54px;
  margin: 0;
  padding: 0 10px 0 9px;
  border: 0;
  border-radius: 16px;
  background: none;
  color: var(--ink-3);
  font: inherit;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease;
}
.ul-flag-country:hover, .ul-flag-field[data-open] .ul-flag-country { background: var(--press); color: var(--ink); }
.ul-flag-country:focus-visible { outline: 2px solid #2b59ea; outline-offset: 1px; }
.ul-flag-chevron { display: block; flex: none; transition: rotate .5s var(--spring); }
.ul-flag-field[data-open] .ul-flag-chevron { rotate: 180deg; }
.ul-flag-box { position: relative; flex: none; display: block; }
.ul-flag-cloth {
  position: absolute;
  display: block;
  max-width: none;
  pointer-events: none;
  filter: drop-shadow(0 1px 2px rgba(16, 16, 28, .22)) drop-shadow(0 6px 11px rgba(16, 16, 28, .27));
  opacity: 0;
  transition: opacity .35s ease;
}
.ul-flag-cloth[data-ready] { opacity: 1; }
.ul-flag-number { position: relative; flex: 1; min-width: 0; height: 100%; margin-left: 10px; }
.ul-flag-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: none;
  font: inherit;
  letter-spacing: inherit;
  font-variant-numeric: inherit;
  font-kerning: inherit;
  color: var(--ink, #111113) !important;
  -webkit-text-fill-color: var(--ink, #111113) !important;
  caret-color: #2b59ea !important;
  z-index: 2;
}
.ul-flag-input::selection { background: rgba(43, 89, 234, .25); }
.ul-flag-ink { display: none !important; }
.ul-flag-glyphs { display: none !important; }
.ul-flag-glyph { display: none !important; }
.ul-flag-glyph[data-code], .ul-flag-ghost[data-code] { color: var(--ink-2); }
.ul-flag-ghost { display: none !important; }
.ul-flag-hint {
  position: absolute;
  left: 0;
  top: -1px;
  color: var(--ink-3);
  pointer-events: none;
  z-index: 1;
  transition: opacity .2s ease, filter .2s ease, transform .3s cubic-bezier(.22, 1, .36, 1);
}
@supports (font: -apple-system-body) { .ul-flag-hint { top: -2px; } }
.ul-flag-hint[data-off] { opacity: 0; filter: blur(4px); pointer-events: none; }
.ul-flag-caret { display: none !important; }
.ul-flag-ok { flex: none; width: 26px; height: 26px; margin-left: 10px; color: #1fa85d; }
.ul-flag-ok svg { display: block; }
.ul-flag-ok path { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset .16s ease, opacity .16s ease; }
.ul-flag-ok[data-on] path { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset .44s cubic-bezier(.3, .7, .2, 1) .08s, opacity .1s ease .08s; }
.ul-flag-panel { padding: 0 10px 10px; font-size: 15px; line-height: 1; letter-spacing: -.1px; transition: opacity .14s ease; }
.ul-flag-field:not([data-open]) .ul-flag-panel { opacity: 0; pointer-events: none; }
.ul-flag-search { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 14px; border-radius: 16px; background: var(--lift); color: var(--ink-3); cursor: text; }
.ul-flag-search svg { flex: none; }
.ul-flag-search input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; background: none; color: var(--ink); font: inherit; letter-spacing: inherit; }
.ul-flag-search input::placeholder { color: var(--ink-3); }
.ul-flag-list {
  height: 256px;
  margin-top: 8px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  border-radius: 14px;
  mask-image: linear-gradient(#000 calc(100% - 30px), transparent);
}
.ul-flag-list::-webkit-scrollbar { display: none; }
.ul-flag-rows { position: relative; margin-bottom: 26px; }
.ul-flag-option { position: relative; display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 14px; cursor: pointer; content-visibility: auto; contain-intrinsic-size: auto 46px; }
.ul-flag-option img { display: block; flex: none; width: 28px; height: 21px; border-radius: 4px; box-shadow: 0 0 0 .5px rgba(16, 16, 28, .14), 0 1px 2px rgba(16, 16, 28, .1); }
.ul-flag-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.3; }
.ul-flag-dial { flex: none; color: var(--ink-2); }
.ul-flag-tick { flex: none; margin-left: auto; }
.ul-flag-glow { position: absolute; left: 0; right: 0; top: 0; height: 46px; border-radius: 14px; background: var(--lift); box-shadow: 0 1px 2px rgba(16, 16, 28, .05); transition: translate .2s cubic-bezier(.2, .9, .25, 1); }
.ul-flag-none { margin: 0; padding: 22px 14px; color: var(--ink-3); }
@keyframes ul-flag-arrive { from { opacity: 0; filter: blur(6px); transform: translateY(10px) scale(.98); } }
.ul-flag-panel[data-arriving] .ul-flag-search { animation: ul-flag-arrive .46s var(--snap) 50ms both; }
.ul-flag-panel[data-arriving] .ul-flag-glow { animation: ul-flag-arrive .46s var(--snap) 160ms both; }
.ul-flag-panel[data-arriving] .ul-flag-option[data-in] { animation: ul-flag-arrive .46s var(--snap) both; animation-delay: calc(clamp(0, var(--i), 7) * 28ms + 100ms); }
.ul-flag-said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 540px) { .ul-flag-field { zoom: .68; } }
@media (prefers-reduced-motion: reduce) {
  .ul-flag-glyph, .ul-flag-hint, .ul-flag-caret, .ul-flag-ok path, .ul-flag-ok[data-on] path, .ul-flag-tray, .ul-flag-field[data-open] .ul-flag-tray, .ul-flag-chevron, .ul-flag-glow { transition: none; }
  .ul-flag-panel[data-arriving] .ul-flag-search, .ul-flag-panel[data-arriving] .ul-flag-glow, .ul-flag-panel[data-arriving] .ul-flag-option[data-in] { animation: none; }
}`,
  js: `(() => {
  const ROWS = [
    ["US","1","(###) ###-####"],["AG","1","(###) ###-####",0,"268"],["AI","1","(###) ###-####",0,"264"],["AS","1","(###) ###-####",0,"684"],
    ["BB","1","(###) ###-####",0,"246"],["BM","1","(###) ###-####",0,"441"],["BS","1","(###) ###-####",0,"242"],
    ["CA","1","(###) ###-####",0,"2(?:04|26|36|49|5(?:0|7)|63|73|89)|3(?:06|43|54|6|82)|4(?:03|1(?:6|8)|28|3(?:1|7|8)|50|68|74)|5(?:06|1(?:4|9)|48|79|8(?:1|4|7))|6(?:04|13|39|47|7|83)|7(?:0(?:5|9)|42|53|78|8(?:0|2))|8(?:07|19|2|67|7(?:3|9))|9(?:0(?:2|5)|42)"],
    ["DM","1","(###) ###-####",0,"767"],["DO","1","(###) ###-####",0,"8001|8[024]9"],["GD","1","(###) ###-####",0,"473"],["GU","1","(###) ###-####",0,"671"],
    ["JM","1","(###) ###-####",0,"658|876"],["KN","1","(###) ###-####",0,"869"],["KY","1","(###) ###-####",0,"345"],["LC","1","(###) ###-####",0,"758"],
    ["MP","1","(###) ###-####",0,"670"],["MS","1","(###) ###-####",0,"664"],["PR","1","(###) ###-####",0,"787|939"],["SX","1","(###) ###-####",0,"721"],
    ["TC","1","(###) ###-####",0,"649"],["TT","1","(###) ###-####",0,"868"],["VC","1","(###) ###-####",0,"784"],["VG","1","(###) ###-####",0,"284"],
    ["VI","1","(###) ###-####",0,"340"],["EG","20","## ########"],["SS","211","### ### ###"],["MA","212","# ## ## ## ##"],
    ["DZ","213","### ## ## ##"],["TN","216","## ### ###"],["LY","218","##-#######"],["GM","220","### ####",[7,9]],
    ["SN","221","## ### ## ##"],["MR","222","## ## ## ##"],["ML","223","## ## ## ##"],["GN","224","### ## ## ##"],
    ["CI","225","## ## ## ####"],["BF","226","## ## ## ##"],["NE","227","## ## ## ##"],["TG","228","## ## ## ##"],
    ["BJ","229","## ## ## ## ##"],["MU","230","#### ####"],["LR","231","## ### ####",[7,9]],["SL","232","## ######"],
    ["GH","233","## ### ####"],["NG","234","### ### ####"],["TD","235","## ## ## ##"],["CF","236","## ## ## ##"],
    ["CM","237","# ## ## ## ##"],["CV","238","### ## ##"],["ST","239","### ####"],["GQ","240","### ### ###"],
    ["GA","241","## ## ## ##",[7,8]],["CG","242","## ### ####"],["CD","243","### ### ###",[7,9]],["AO","244","### ### ###"],
    ["GW","245","### ### ###"],["IO","246","### ####"],["AC","247","#####"],["SC","248","# ### ###"],
    ["SD","249","## ### ####"],["RW","250","### ### ###"],["ET","251","## ### ####"],["SO","252","# #######",[7,8,9]],
    ["DJ","253","## ## ## ##"],["KE","254","### ######"],["TZ","255","### ### ###"],["UG","256","### ######"],
    ["BI","257","## ## ## ##"],["MZ","258","## ### ####"],["ZM","260","## #######"],["MG","261","## ## ### ##"],
    ["RE","262","### ## ## ##"],["YT","262","### ## ## ##",0,"2(?:6(?:8|9(?:0|1|5|6)))|639|7093"],["ZW","263","## ### ####"],["NA","264","## ### ####"],
    ["MW","265","### ## ## ##"],["LS","266","#### ####"],["BW","267","## ### ###"],["SZ","268","#### ####"],
    ["KM","269","### ## ##"],["ZA","27","## ### ####",[5,6,7,8,9]],["SH","290","#####"],["TA","290","####",0,"8"],
    ["ER","291","# ### ###"],["AW","297","### ####"],["FO","298","## ## ##"],["GL","299","## ## ##"],
    ["GR","30","### ### ####"],["NL","31","# ########",[9,11]],["BE","32","### ## ## ##"],["FR","33","# ## ## ## ##"],
    ["ES","34","### ## ## ##"],["GI","350","########"],["PT","351","### ### ###"],["LU","352","### ### ###"],
    ["IE","353","## ### ####"],["IS","354","### ####",[7,9]],["AL","355","## ### ####"],["MT","356","#### ####"],
    ["CY","357","## ######"],["FI","358","## #######",[6,7,8,9,10]],["AX","358","## #######",[6,7,8,9,10],"18"],["BG","359","## ### ###",[8,9]],
    ["HU","36","## ### ####"],["LT","370","### #####"],["LV","371","## ### ###"],["EE","372","#### ####",[7,8]],
    ["MD","373","### ## ###"],["AM","374","## ######"],["BY","375","## ###-##-##"],["AD","376","### ###",[6,9]],
    ["MC","377","# ## ## ## ##",[8,9]],["SM","378","## ## ## ##"],["UA","380","## ### ####"],["RS","381","## #######",[8,9,10]],
    ["ME","382","## ### ###"],["XK","383","## ### ###"],["HR","385","## ### ####",[8,9]],["SI","386","## ### ###"],
    ["BA","387","## ### ###",[8,9]],["MK","389","## ### ###"],["IT","39","### ### ####",[9,10]],["VA","39","### ### ####",[9,10],"06698"],
    ["RO","40","### ### ###"],["CH","41","## ### ## ##"],["CZ","420","### ### ###"],["SK","421","### ### ###"],
    ["LI","423","### ### ###",[7,9]],["AT","43","### ######",[7,8,9,10,11,12,13]],["GB","44","#### ######"],["GG","44","#### ######",0,"1481|7(?:781|839)"],
    ["IM","44","#### ######",0,"74576|(?:16|7[56])24"],["JE","44","#### ######",0,"1534|7(?:509|797|829|937)"],["DK","45","## ## ## ##"],["SE","46","## ### ## ##"],
    ["NO","47","### ## ###"],["SJ","47","### ## ###",0,"79"],["PL","48","### ### ###"],["DE","49","#### #######",[10,11]],
    ["FK","500","#####"],["BZ","501","###-####"],["GT","502","#### ####"],["SV","503","#### ####"],
    ["HN","504","####-####"],["NI","505","#### ####"],["CR","506","#### ####"],["PA","507","####-####",[7,8]],
    ["PM","508","## ## ##",[6,9]],["HT","509","## ## ####"],["PE","51","### ### ###"],["MX","52","### ### ####"],
    ["CU","53","# #######"],["AR","54","# ## ####-####",[10,11]],["BR","55","## #####-####",[10,11]],["CL","56","# #### ####"],
    ["CO","57","### #######"],["VE","58","###-#######"],["GP","590","### ## ## ##"],["MF","590","### ## ## ##",0,"5907"],
    ["BO","591","########"],["GY","592","### ####"],["EC","593","## ### ####"],["GF","594","### ## ## ##"],
    ["PY","595","### ######"],["MQ","596","### ## ## ##"],["SR","597","###-####"],["UY","598","## ### ###"],
    ["CW","599","# ### ####",[7,8]],["BQ","599","### ####",0,"[347]"],["MY","60","##-### ####",[9,10]],["AU","61","### ### ###"],
    ["ID","62","###-###-###",[9,10,11,12]],["PH","63","### ### ####"],["NZ","64","## ### ####",[8,9,10]],["SG","65","#### ####"],
    ["TH","66","## ### ####"],["TL","670","#### ####"],["NF","672","# #####"],["BN","673","### ####"],
    ["NR","674","### ####"],["PG","675","#### ####"],["TO","676","### ####"],["SB","677","## #####",[5,7]],
    ["VU","678","### ####"],["FJ","679","### ####"],["PW","680","### ####"],["WF","681","## ## ##"],
    ["CK","682","## ###"],["NU","683","### ####",[4,7]],["WS","685","## #####",[7,10]],["KI","686","########"],
    ["NC","687","##.##.##"],["TV","688","## ####",[6,7]],["PF","689","## ## ## ##"],["TK","690","####",[4,5,6,7]],
    ["FM","691","### ####"],["MH","692","###-####"],["RU","7","### ###-##-##"],["KZ","7","### ### ####",0,"7"],
    ["JP","81","##-####-####"],["KR","82","##-####-####",[9,10]],["VN","84","### ### ###"],["KP","850","### ### ####"],
    ["HK","852","#### ####"],["MO","853","#### ####"],["KH","855","## ### ###",[8,9]],["LA","856","## ## ### ###",[9,10]],
    ["CN","86","### #### ####"],["BD","880","####-######"],["TW","886","### ### ###"],["TR","90","### ### ## ##"],
    ["IN","91","##### #####"],["PK","92","### #######"],["AF","93","## ### ####"],["LK","94","## ### ####"],
    ["MM","95","# ### ####",[7,8,9,10]],["MV","960","###-####"],["LB","961","## ### ###",[7,8]],["JO","962","# #### ####"],
    ["SY","963","### ### ###"],["IQ","964","### ### ####"],["KW","965","### #####"],["SA","966","## ### ####"],
    ["YE","967","### ### ###"],["OM","968","#### ####"],["PS","970","### ### ###"],["AE","971","## ### ####"],
    ["IL","972","##-###-####"],["BH","973","#### ####"],["QA","974","#### ####"],["BT","975","## ## ## ##"],
    ["MN","976","#### ####"],["NP","977","###-#######"],["IR","98","### ### ####"],["TJ","992","## ### ####"],
    ["TM","993","## ######"],["AZ","994","## ### ## ##"],["GE","995","### ## ## ##"],["KG","996","### ### ###"],["UZ","998","## ### ## ##"]
  ];
  const ZERO = new Set("EG SS MA DZ LY LR SL GH NG CD SD RW ET SO KE TZ UG ZM MG RE YT ZW NA MW ZA ER NL BE FR IE AL FI AX BG LT MD AM MC UA RS ME XK HR SI BA MK RO CH SK LI AT GB GG IM JE SE DE PM PE CU AR BR CO VE GP MF BO EC GF PY MQ UY MY AU ID PH NZ TH KI JP KR VN KP KH LA CN BD TW TR IN PK AF LK MM LB JO SY IQ SA YE PS AE IL MN NP IR AZ GE KG".split(" "));
  const PLANS = new Map();
  for (const [iso, dial, grouping, sizes, begins] of ROWS) {
    const list = PLANS.get(dial) || [];
    list.push({ iso, dial, grouping, sizes: sizes || [grouping.split("#").length - 1], begins: begins ? new RegExp("^(?:" + begins + ")") : null });
    PLANS.set(dial, list);
  }
  const DIALS = [...PLANS.keys()];
  const COUNTRIES = [...PLANS.values()].flat();
  const LONGEST = 15;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const names = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
  const nameOf = iso => names?.of(iso) ?? iso;
  const src = iso => {
    const code = (iso || "us").toLowerCase().trim();
    return "https://flagcdn.com/" + code + ".svg";
  };
  const COMMON = ["US", "GB", "TR", "DE", "FR", "JP", "BR", "CA", "IN", "ES", "IT", "MX", "AU", "KR", "NL", "CN"];
  const ALSO = { TR: "turkey", US: "usa america", GB: "uk great britain england scotland wales", AE: "uae emirates dubai", RU: "russia", KR: "korea", KP: "korea", CZ: "czech republic", NL: "holland", CI: "ivory coast", MM: "burma", CD: "dr congo", HK: "hong kong", MO: "macau", VA: "vatican", PS: "palestine", SZ: "swaziland", MK: "macedonia", CV: "cape verde", TL: "east timor" };
  const plain = text => text.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
  const ALL_ENTRIES = COUNTRIES.map(country => { const name = nameOf(country.iso); return { country, name, find: plain(name) }; }).sort((a, b) => a.name.localeCompare(b.name));

  function countryOf(digits, pin) {
    for (let size = 1; size <= 3 && size <= digits.length; size++) {
      const list = PLANS.get(digits.slice(0, size));
      if (!list) continue;
      const national = digits.slice(size);
      return list.find(item => item.begins?.test(national)) ?? list.find(item => item.iso === pin) ?? list[0];
    }
    return null;
  }

  function read(typed, plus, pin) {
    let digits = typed.replace(/\\D/g, "").slice(0, LONGEST + 3), country = countryOf(digits, pin), dropped = 0;
    if (country) {
      const national = digits.slice(country.dial.length);
      if (national.startsWith("00")) { dropped = country.dial.length + 2; digits = national.slice(2); country = countryOf(digits, pin); }
      else if (national.length > 1 && (country.dial === "1" ? /^[01]/.test(national) : national[0] === "0" && ZERO.has(country.iso))) { dropped = 1; digits = country.dial + national.slice(1); country = countryOf(digits, pin); }
    }
    digits = digits.slice(0, LONGEST);
    const glyphs = [];
    if (country) digits = digits.slice(0, country.dial.length + Math.max(...country.sizes));
    const split = country ? country.dial.length : digits.length, national = digits.slice(split);
    if (digits || plus) glyphs.push({ key: "+", char: "+", code: !!country, digit: false });
    for (let i = 0; i < split; i++) glyphs.push({ key: "d" + i, char: digits[i], code: !!country, digit: true });
    if (country && national) {
      glyphs.push({ key: "m" + split + ":0", char: " ", code: false, digit: false });
      let used = 0, marks = 1;
      for (const char of country.grouping) {
        if (used >= national.length) break;
        if (char === "#") { glyphs.push({ key: "d" + (split + used), char: national[used], code: false, digit: true }); used++; marks = 0; }
        else glyphs.push({ key: "m" + (split + used) + ":" + (marks++), char, code: false, digit: false });
      }
      for (; used < national.length; used++) glyphs.push({ key: "d" + (split + used), char: national[used], code: false, digit: true });
    }
    return { digits, country, dropped, glyphs, text: glyphs.map(g => g.char).join(""), complete: !!country && country.sizes.includes(national.length) };
  }

  const maybe = digits => DIALS.filter(d => d.startsWith(digits)).slice(0, 12).map(d => PLANS.get(d)[0].iso);

  function caretAfter(glyphs, before, pastPlus, ahead = false) {
    if (before <= 0 && !ahead) return pastPlus && glyphs.length ? 1 : 0;
    let seen = 0;
    for (let i = 0; i < glyphs.length; i++) {
      if (!glyphs[i].digit) continue;
      if (ahead && seen === before) return i;
      if (++seen === before && !ahead) return i + 1;
    }
    return glyphs.length;
  }

  function searchCountries(query) {
    const text = plain(query.trim()), digits = text.replace(/\\D/g, "");
    if (!text) return ALL_ENTRIES;
    if (digits && /^[+\\d\\s()-]+$/.test(text)) {
      return ALL_ENTRIES.filter(e => e.country.dial.startsWith(digits) || digits.startsWith(e.country.dial))
        .sort((a, b) => a.country.dial.length - b.country.dial.length || Number(!!a.country.begins) - Number(!!b.country.begins));
    }
    const rank = e => e.find.startsWith(text) ? 0 : e.find.includes(" " + text) ? 1 : e.find.includes(text) ? 2 : e.country.iso.toLowerCase() === text || (ALSO[e.country.iso] || "").split(" ").some(w => w.startsWith(text)) ? 3 : 9;
    return ALL_ENTRIES.map(e => ({ e, r: rank(e) })).filter(x => x.r < 9).sort((a, b) => a.r - b.r).map(x => x.e);
  }

  const CLOTH = { w: 48, h: 36, left: 12, top: 15, right: 18, bottom: 15 };
  const COLUMNS = 46, ROWS_GRID = 22, OVER = 0.05, LIFT = 0.74, SHIFT = -0.1, SAG = 0.05, SLACK = 1.08;
  const WAVES = [[1.18, 0.58, 0.58, 0.9, 0], [2.15, 1.0, 0.15, -0.8, 1.3], [0.5, 0.23, 0.13, 0.4, 4.1]];
  const HELD = 0.3, FROM = -0.46, TO = 1.56, BLOW = 1.05, BAND = 0.24, SWELL = 0.3, WIDTH = 0.26, DRIFT = 0.07, LEAN = 0.22;
  const FLAP = 0.5, KEY = 0.5, RISE = 0.09, CALM = 0.7, APART = 0.16, SOON = 0.075, STEEPEST = 1.15;
  const ROLL = { from: -0.3, to: 1.9, run: 1.3, width: 0.4, waves: 1.15, steep: 0.5, most: 0.72, rise: 0.16, out: 0.5 };
  const LIGHT = (() => { const v = [-0.44, -0.6, 0.67], n = Math.hypot(...v); return v.map(c => c / n); })();
  const along = (i, of) => -OVER + (1 + 2 * OVER) * i / of;
  const frontAt = age => { const t = Math.min(1, Math.max(0, age / BLOW)); return FROM + (TO - FROM) * (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); };

  const VERTEX = \`#version 300 es
in vec2 aAt;in vec3 aNormal;in vec2 aUv;uniform vec2 uView;out vec2 vUv;out vec3 vNormal;
void main(){gl_Position=vec4(aAt.x/uView.x*2.-1.,1.-aAt.y/uView.y*2.,0.,1.);vUv=aUv;vNormal=aNormal;}\`;
  const FRAGMENT = \`#version 300 es
precision highp float;in vec2 vUv;in vec3 vNormal;uniform sampler2D uFlag0,uFlag1,uFlag2,uFlag3;uniform vec3 uFront;uniform vec2 uSize;uniform vec3 uLight;out vec4 color;
vec3 lab(vec3 c){c=pow(c,vec3(2.2));vec3 lms=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.));return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*lms;}
vec3 rgb(vec3 c){vec3 lms=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*c;lms=lms*lms*lms;return pow(clamp(mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*lms,0.,1.),vec3(1./2.2));}
float behind(float at,float front){float k=clamp(.5-(at-front)/0.4800,0.,1.);return k*k*k*(k*(k*6.-15.)+10.);}
vec2 drift(vec2 uv,float by){return clamp(uv+vec2(by*0.0700,0.),0.,1.);}
void main(){
  vec2 uv=clamp(vUv,0.,1.);float at=vUv.x+0.2200*(vUv.y-.5);
  float k1=behind(at,uFront.x),k2=behind(at,uFront.y),k3=behind(at,uFront.z);
  vec3 c=lab(texture(uFlag0,drift(uv,-k1)).rgb);
  c=mix(c,lab(texture(uFlag1,drift(uv,1.-k1-k2)).rgb),k1);
  c=mix(c,lab(texture(uFlag2,drift(uv,1.-k2-k3)).rgb),k2);
  c=mix(c,lab(texture(uFlag3,drift(uv,1.-k3)).rgb),k3);
  c=rgb(c);float changing=max(k1*(1.-k1),max(k2*(1.-k2),k3*(1.-k3)))*4.;
  vec3 n=normalize(vNormal);float turn=dot(n,uLight)-uLight.z;
  c*=1.-.5*(1.-exp(2.4*min(turn,0.)));c+=(1.-c)*(.2*smoothstep(0.,.34,turn)+.1*changing);
  vec2 p=(vUv-.5)*uSize,q=abs(p)-uSize*.5+2.;
  float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-2.;float soft=max(fwidth(sd),.0001)*.75;
  c*=1.-.085*smoothstep(-1.3,-.2,sd);color=vec4(c*smoothstep(soft,-soft,sd),smoothstep(soft,-soft,sd));
}\`;

  class Cloth {
    constructor(first) {
      this.canvas = null; this.gl = null; this.raf = 0; this.last = 0; this.ratio = 0;
      this.phase = WAVES.map(w => w[4]); this.wind = 0; this.gust = 0; this.flap = 0;
      this.rolls = []; this.train = 0; this.since = 1; this.layers = []; this.textures = new Map();
      this.want = first; this.ticket = 0;
      this.points = new Float32Array((COLUMNS + 1) * (ROWS_GRID + 1) * 3);
      this.mesh = new Float32Array((COLUMNS + 1) * (ROWS_GRID + 1) * 5);
      this.buffer = null; this.uniforms = {};
    }
    mount(canvas) {
      const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
      if (!gl) return;
      this.canvas = canvas; this.gl = gl;
      const prog = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const sh = gl.createShader(type); gl.shaderSource(sh, source); gl.compileShader(sh); gl.attachShader(prog, sh); gl.deleteShader(sh);
      }
      gl.linkProgram(prog); gl.useProgram(prog);
      for (const name of ["uFlag0","uFlag1","uFlag2","uFlag3","uFront","uSize","uView","uLight"]) this.uniforms[name] = gl.getUniformLocation(prog, name);
      gl.uniform1i(this.uniforms.uFlag0, 0); gl.uniform1i(this.uniforms.uFlag1, 1);
      gl.uniform1i(this.uniforms.uFlag2, 2); gl.uniform1i(this.uniforms.uFlag3, 3);
      gl.uniform2f(this.uniforms.uSize, CLOTH.w, CLOTH.h);
      gl.uniform3f(this.uniforms.uLight, LIGHT[0], LIGHT[1], LIGHT[2]);
      const cols = COLUMNS + 1, rows = ROWS_GRID + 1, uv = new Float32Array(cols * rows * 2), idx = new Uint16Array(COLUMNS * ROWS_GRID * 6);
      for (let j = 0, n = 0; j < rows; j++) for (let i = 0; i < cols; i++) { uv[n++] = along(i, COLUMNS); uv[n++] = along(j, ROWS_GRID); }
      for (let j = 0, n = 0; j < ROWS_GRID; j++) for (let i = 0; i < COLUMNS; i++) {
        const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
        idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
      }
      const attr = (name, size, stride, offset) => { const a = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, gl.FLOAT, false, stride, offset); };
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); attr("aUv", 2, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      this.buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, this.mesh.byteLength, gl.DYNAMIC_DRAW);
      attr("aAt", 2, 20, 0); attr("aNormal", 3, 20, 8);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      const plainTex = this.plainTex(), start = tex => { this.layers = [{ texture: tex, age: BLOW }]; canvas.dataset.ready = ""; };
      this.textures.set("", Promise.resolve(plainTex));
      if (this.want) {
        const ticket = ++this.ticket;
        this.texture(this.want).then(t => { if (ticket === this.ticket && this.gl) start(t); }, () => { if (ticket === this.ticket && this.gl) start(plainTex); });
      } else start(plainTex);
      const loop = now => {
        this.raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 1 / 60);
        this.last = now; this.step(dt); this.draw();
      };
      this.raf = requestAnimationFrame(loop);
    }
    show(iso) {
      if (iso === this.want) return;
      this.want = iso;
      if (!this.gl) return;
      const ticket = ++this.ticket;
      this.texture(iso || "").then(tex => {
        if (ticket !== this.ticket || !this.gl) return;
        if (!this.layers.length) { this.layers = [{ texture: tex, age: BLOW }]; this.canvas.dataset.ready = ""; return; }
        if (this.layers.length === 4) this.layers.shift();
        this.layers.push({ texture: tex, age: 0 });
        this.wind = Math.min(1, this.wind + 0.6);
      }).catch(() => {});
    }
    tap() {
      if (!this.gl) return;
      const soon = this.since < SOON, amount = Math.min(1, this.since / APART);
      this.since = 0;
      if (!soon) this.rolls.push({ at: ROLL.from, age: 0, steep: ROLL.steep * amount, now: 0 });
      if (this.rolls.length > 12) this.rolls.shift();
      this.wind = Math.min(1, this.wind + KEY * amount);
    }
    plainTex() {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      return t;
    }
    async loadSvgText(iso) {
      const code = (iso || "us").toLowerCase().trim();
      const urls = [
        "https://flagcdn.com/" + code + ".svg",
        "https://mach-components-db.codalchemy.workers.dev/flags/" + code + ".svg",
        "/media/flags/" + code + ".svg"
      ];
      for (const u of urls) {
        try {
          const res = await fetch(u, { mode: "cors" });
          if (res.ok) {
            const txt = await res.text();
            if (txt && txt.includes("<svg")) return txt;
          }
        } catch (_) {}
      }
      if (code === "us") {
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><path fill="#bd3d44" d="M0 0h640v480H0"/><path stroke="#fff" stroke-width="37" d="M0 55.3h640M0 129h640M0 203h640M0 277h640M0 351h640M0 425h640"/><path fill="#192f5d" d="M0 0h364.8v258.5H0"/></svg>';
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" fill="#2b59ea"/></svg>';
    }
    texture(iso) {
      let made = this.textures.get(iso);
      if (!made) {
        made = (async () => {
          const text = await this.loadSvgText(iso);
          const svgStart = text.indexOf("<svg");
          const cleanText = svgStart > 0 ? text.slice(svgStart) : text;
          const openMatch = cleanText.match(/<svg\\b([^>]*)>/i);
          let sized = cleanText;
          if (openMatch) {
            let attrs = openMatch[1];
            if (!/\\bxmlns\\s*=/i.test(attrs)) attrs += ' xmlns="http://www.w3.org/2000/svg"';
            if (!/\\bwidth\\s*=/i.test(attrs)) attrs += ' width="640"';
            if (!/\\bheight\\s*=/i.test(attrs)) attrs += ' height="480"';
            sized = cleanText.slice(0, openMatch.index) + "<svg" + attrs + ">" + cleanText.slice(openMatch.index + openMatch[0].length);
          }
          const url = URL.createObjectURL(new Blob([sized], { type: "image/svg+xml;charset=utf-8" })), img = new Image();
          img.crossOrigin = "anonymous";
          try {
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
            const paper = document.createElement("canvas"); paper.width = 640; paper.height = 480;
            paper.getContext("2d").drawImage(img, 0, 0, 640, 480);
            const gl = this.gl; if (!gl) throw new Error("gone");
            const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
            if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
            return tex;
          } finally { URL.revokeObjectURL(url); }
        })();
        this.textures.set(iso, made);
        made.catch(() => this.textures.delete(iso));
      }
      return made;
    }
    ready(iso) { if (this.gl) this.texture(iso).catch(() => {}); }
    step(dt) {
      const near = 1 - Math.exp(-dt / RISE);
      this.wind *= Math.exp(-dt / CALM);
      this.gust += (this.wind - this.gust) * near;
      this.flap += (this.gust - this.flap) * near;
      this.since += dt;
      this.train += dt * ROLL.run * ROLL.waves * Math.PI * 2;
      for (let k = 0; k < WAVES.length; k++) this.phase[k] += dt * WAVES[k][1] * Math.PI * 2;
      for (const roll of this.rolls) {
        roll.at += dt * ROLL.run; roll.age += dt;
        const r = Math.min(1, roll.age / ROLL.rise), o = Math.min(1, Math.max(0, (ROLL.to - roll.at) / ROLL.out));
        roll.now = roll.steep * r * r * (3 - 2 * r) * o * o * (3 - 2 * o);
      }
      while (this.rolls.length && this.rolls[0].at >= ROLL.to) this.rolls.shift();
      for (let i = 1; i < this.layers.length; i++) this.layers[i].age += dt;
      while (this.layers.length > 1 && this.layers[1].age >= BLOW) this.layers.shift();
    }
    slope(s, v, gain) {
      const hold = Math.min(1, Math.max(0, s)), free = HELD + (1 - HELD) * hold * hold * (3 - 2 * hold);
      let slope = 0;
      for (let k = 0; k < WAVES.length; k++) slope += WAVES[k][2] * Math.sin(Math.PI * 2 * WAVES[k][0] * s - this.phase[k] + WAVES[k][3] * v);
      slope *= gain * free * (0.92 + 0.16 * v);
      for (let i = 1; i < this.layers.length; i++) {
        const u = (s + LEAN * (v - 0.5) - frontAt(this.layers[i].age)) / WIDTH;
        slope -= SWELL * Math.sin(Math.PI * Math.min(1, this.layers[i].age / BLOW)) * (0.4 + 0.6 * hold) * 1.6487 * u * Math.exp(-u * u / 2);
      }
      if (this.rolls.length) {
        const at = s + LEAN * (v - 0.5); let swell = 0;
        for (const r of this.rolls) { const u = (at - r.at) / ROLL.width; swell += r.now * Math.exp(-u * u / 2); }
        slope += ROLL.most * Math.tanh(swell / ROLL.most) * (0.45 + 0.55 * hold) * Math.sin(Math.PI * 2 * ROLL.waves * at - this.train);
      }
      return STEEPEST * Math.tanh(slope / STEEPEST);
    }
    draw() {
      const gl = this.gl, canvas = this.canvas, ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = CLOTH.left + CLOTH.w + CLOTH.right, h = CLOTH.top + CLOTH.h + CLOTH.bottom;
      if (ratio !== this.ratio) {
        this.ratio = ratio; canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(this.uniforms.uView, w, h);
      }
      const still = calm(), gain = still ? 0 : 1 + FLAP * this.flap;
      const cols = COLUMNS + 1, rows = ROWS_GRID + 1, pts = this.points, mesh = this.mesh;
      for (let j = 0; j < rows; j++) {
        const v = along(j, ROWS_GRID); let x = 0, z = 0, before = 0;
        for (let i = 0; i < cols; i++) {
          const s = along(i, COLUMNS), n = (j * cols + i) * 3;
          if (s <= 0) { pts[n] = s * CLOTH.w; pts[n + 1] = v * CLOTH.h; pts[n + 2] = 0; continue; }
          const sl = still ? 0 : this.slope((before + s) / 2, v, gain), step = (s - before) * CLOTH.w * (still ? 1 : SLACK);
          x += step * Math.cos(sl); z += step * Math.sin(sl); before = s;
          const hang = Math.min(1, s);
          pts[n] = x; pts[n + 1] = v * CLOTH.h + (still ? 0 : SAG * CLOTH.h * hang * hang * (1 - 0.4 * v)); pts[n + 2] = z;
        }
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const n = (j * cols + i) * 3, m = (j * cols + i) * 5;
        const l = (j * cols + Math.max(0, i - 1)) * 3, r = (j * cols + Math.min(COLUMNS, i + 1)) * 3;
        const u = (Math.max(0, j - 1) * cols + i) * 3, d = (Math.min(ROWS_GRID, j + 1) * cols + i) * 3;
        const ax = pts[r] - pts[l], ay = pts[r + 1] - pts[l + 1], az = pts[r + 2] - pts[l + 2];
        const bx = pts[d] - pts[u], by = pts[d + 1] - pts[u + 1], bz = pts[d + 2] - pts[u + 2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, sz = Math.hypot(nx, ny, nz) || 1;
        mesh[m] = CLOTH.left + pts[n] + pts[n + 2] * SHIFT; mesh[m + 1] = CLOTH.top + pts[n + 1] - pts[n + 2] * LIFT;
        mesh[m + 2] = nx / sz; mesh[m + 3] = ny / sz; mesh[m + 4] = nz / sz;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!this.layers.length) return;
      for (let i = 0; i < 4; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, (this.layers[i] || this.layers[0]).texture); }
      const fr = l => l ? frontAt(l.age) : -9;
      gl.uniform3f(this.uniforms.uFront, fr(this.layers[1]), fr(this.layers[2]), fr(this.layers[3]));
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh);
      gl.drawElements(gl.TRIANGLES, COLUMNS * ROWS_GRID * 6, gl.UNSIGNED_SHORT, 0);
    }
  }

  const GLIDE = "cubic-bezier(.22, 1, .36, 1)";
  const SPRING_CURVE = "linear(0, 0.0236, 0.0855, 0.1735, 0.2771, 0.3878, 0.4988, 0.6052, 0.7031, 0.7903, 0.8655, 0.9282, 0.9788, 1.0178, 1.0464, 1.0658, 1.0775, 1.0828, 1.0831, 1.0796, 1.0733, 1.0652, 1.0562, 1.0469, 1.0378, 1.0292, 1.0214, 1.0145, 1.0087, 1.004, 1.0002, 0.9973, 0.9953, 0.994, 0.9933, 0.993, 0.9932, 0.9936, 0.9942, 0.9949, 0.9957, 0.9964, 0.9972, 0.9979, 1)";

  document.querySelectorAll(".ul-flag-field").forEach(root => {
    if (root.dataset.init) return;
    root.dataset.init = "1";
    const rowEl = root.querySelector(".ul-flag-row"), countryBtn = root.querySelector(".ul-flag-country");
    const canvas = root.querySelector(".ul-flag-cloth"), input = root.querySelector(".ul-flag-input");
    const ink = root.querySelector(".ul-flag-ink"), glyphsEl = root.querySelector(".ul-flag-glyphs");
    const ghosts = root.querySelector(".ul-flag-ghosts"), hint = root.querySelector(".ul-flag-hint");
    const bar = root.querySelector(".ul-flag-caret"), okEl = root.querySelector(".ul-flag-ok");
    const said = root.querySelector(".ul-flag-said"), panel = root.querySelector(".ul-flag-panel");
    const searchIn = panel.querySelector("input"), listEl = panel.querySelector(".ul-flag-list");
    const rowsEl = panel.querySelector(".ul-flag-rows"), glowEl = panel.querySelector(".ul-flag-glow");
    const noneEl = panel.querySelector(".ul-flag-none");

    const cloth = new Cloth("US");
    cloth.mount(canvas);
    for (const iso of COMMON) cloth.ready(iso);

    let entry = { digits: "", plus: false }, flag = "US", open = false;
    let marked = { from: 0, to: 0 }, caretPos = null, seen = new Map(), closeTimer = 0, arriveTimer = 0;
    let found = ALL_ENTRIES, activeIdx = 0;
    const ROW_H = 46;

    const blink = bar.firstElementChild.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.6 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }],
      { duration: 1150, iterations: Infinity, delay: 450 }
    );

    function settle(jump = false) {
      const from = input.selectionStart ?? 0, to = input.selectionEnd ?? from;
      const marks = glyphsEl.querySelectorAll("[data-key]"), end = marks[marks.length - 1];
      marked = { from, to };
      const x = !end ? 0 : from >= marks.length ? end.offsetLeft + end.offsetWidth : marks[from].offsetLeft;
      if (jump) bar.style.transition = "none";
      bar.style.translate = x + "px 0";
      bar.toggleAttribute("data-on", from === to && document.activeElement === input);
      if (jump) { void bar.offsetWidth; bar.style.transition = ""; }
      blink.currentTime = 0;
    }

    function paintNumber() {
      const reading = read(entry.digits, entry.plus, flag);
      if (reading.country && reading.country.iso !== flag) {
        flag = reading.country.iso;
        cloth.show(flag);
        const cname = nameOf(flag);
        countryBtn.setAttribute("aria-label", cname + ". Choose another country");
        said.textContent = cname;
      }
      if (!reading.country && reading.digits) {
        for (const iso of maybe(reading.digits)) cloth.ready(iso);
      }
      if (input.value !== reading.text) input.value = reading.text;
      hint.toggleAttribute("data-off", !!reading.text);
      okEl.toggleAttribute("data-on", reading.complete);

      const quiet = calm(), before = seen, now = new Map();
      const mapEl = new Map();
      for (const node of [...glyphsEl.children]) mapEl.set(node.dataset.key, node);
      const frag = document.createDocumentFragment();
      const freshNodes = [];
      for (const g of reading.glyphs) {
        let el = mapEl.get(g.key);
        const isNew = !el;
        if (!el) {
          el = document.createElement("span");
          el.className = "ul-flag-glyph";
          el.dataset.key = g.key;
        }
        if (el.textContent !== g.char) el.textContent = g.char;
        el.toggleAttribute("data-code", g.code);
        frag.appendChild(el);
        if (isNew) freshNodes.push(el);
      }
      glyphsEl.replaceChildren(frag);
      if (caretPos !== null && document.activeElement === input) input.setSelectionRange(caretPos, caretPos);
      caretPos = null;

      for (const mark of glyphsEl.querySelectorAll("[data-key]")) {
        const key = mark.dataset.key, x = mark.offsetLeft, was = before.get(key);
        now.set(key, { x, char: mark.textContent || "", code: mark.hasAttribute("data-code") });
        if (!was) {
          if (!quiet && freshNodes.includes(mark)) {
            mark.animate([{ opacity: 0, filter: "blur(6px)", transform: "translateY(10px) scale(.6)" }, { opacity: 1, filter: "blur(0px)", transform: "none" }], { duration: 500, easing: SPRING_CURVE });
          }
          continue;
        }
        if (quiet || Math.abs(was.x - x) < 0.5) continue;
        const moving = mark.getAnimations().find(a => a.id === "glide"), flying = moving ? parseFloat(getComputedStyle(mark).translate) || 0 : 0;
        moving?.cancel();
        mark.animate([{ translate: (was.x - x + flying) + "px 0" }, { translate: "0 0" }], { duration: 460, easing: GLIDE, id: "glide" });
      }
      if (!quiet) for (const [key, was] of before) {
        if (now.has(key) || !was.char.trim()) continue;
        const ghost = document.createElement("span");
        ghost.className = "ul-flag-ghost"; ghost.textContent = was.char; ghost.style.left = was.x + "px";
        if (was.code) ghost.dataset.code = "";
        ghosts.append(ghost);
        const gone = () => ghost.remove();
        ghost.animate([{ opacity: 1, filter: "blur(0px)", transform: "none" }, { opacity: 0, filter: "blur(6px)", transform: "translateY(8px) scale(.7)" }], { duration: 180, easing: "cubic-bezier(.4, 0, 1, 1)", fill: "forwards" }).finished.then(gone, gone);
      }
      seen = now;
      settle();
    }

    function take(digits, plus, before, pastPlus, ahead = false, up = flag) {
      const now = read(digits, plus, up);
      caretPos = caretAfter(now.glyphs, Math.min(Math.max(0, before - now.dropped), now.digits.length), pastPlus, ahead);
      if (now.digits !== entry.digits) cloth.tap();
      entry = { digits: now.digits, plus: plus || now.digits.length > 0 };
      paintNumber();
    }

    input.addEventListener("input", e => {
      const kind = e.inputType, was = read(entry.digits, entry.plus, flag).text;
      let raw = input.value, at = input.selectionStart ?? raw.length;
      const again = raw.lastIndexOf("+");
      if (again > 0) { raw = raw.slice(again); at = Math.max(0, at - again); }
      let digits = raw.replace(/\\D/g, ""), before = raw.slice(0, at).replace(/\\D/g, "").length, plus = raw.includes("+");
      if (digits.startsWith("00")) { digits = digits.slice(2); before = Math.max(0, before - 2); plus = true; }
      else if (!plus && digits) {
        const home = COUNTRIES.find(c => c.iso === flag);
        if (home && (!was || (marked.from === 0 && marked.to >= was.length))) { digits = home.dial + digits; before += home.dial.length; plus = true; }
      }
      if (digits === entry.digits && raw.length < was.length) {
        if (kind === "deleteContentBackward" && before > 0) { digits = digits.slice(0, before - 1) + digits.slice(before); before--; }
        else if (kind === "deleteContentForward" && before < digits.length) digits = digits.slice(0, before) + digits.slice(before + 1);
      }
      take(digits, plus, before, at > 0, kind === "deleteContentForward");
    });

    function renderRows(top) {
      for (const n of [...rowsEl.children]) if (n !== glowEl) n.remove();
      if (!found.length) {
        rowsEl.hidden = true; noneEl.hidden = false; return;
      }
      rowsEl.hidden = false; noneEl.hidden = true;
      rowsEl.style.height = (found.length * ROW_H) + "px";
      glowEl.style.translate = "0 " + (Math.min(activeIdx, found.length - 1) * ROW_H) + "px";
      const frag = document.createDocumentFragment();
      found.forEach((item, i) => {
        const row = document.createElement("div");
        row.className = "ul-flag-option"; row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(item.country.iso === flag));
        row.dataset.iso = item.country.iso;
        if (top >= 0 && i >= top && i < top + 7) { row.dataset.in = ""; row.style.setProperty("--i", String(i - top)); }
        row.innerHTML = \`<img src="\${src(item.country.iso)}" alt="" width="28" height="21" loading="lazy" decoding="async" onerror="var c=(this.parentElement.dataset.iso||'').toLowerCase();if(!this.dataset.f){this.dataset.f='1';this.src='https://mach-components-db.codalchemy.workers.dev/flags/'+c+'.svg'}else if(this.dataset.f==='1'){this.dataset.f='2';this.src='/media/flags/'+c+'.svg'}"><span class="ul-flag-name">\${item.name}</span><span class="ul-flag-dial">+\${item.country.dial}</span>\` +
          (item.country.iso === flag ? '<svg class="ul-flag-tick" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" /></svg>' : "");
        frag.appendChild(row);
      });
      rowsEl.appendChild(frag);
    }

    function setOpen(next, refocusInput = false) {
      if (open === next) return;
      open = next;
      root.toggleAttribute("data-open", open);
      countryBtn.setAttribute("aria-expanded", String(open));
      clearTimeout(closeTimer); clearTimeout(arriveTimer);
      if (open) {
        searchIn.value = "";
        found = ALL_ENTRIES;
        const first = Math.max(0, ALL_ENTRIES.findIndex(e => e.country.iso === flag));
        activeIdx = first;
        const top = Math.max(0, first - 2);
        renderRows(top);
        panel.hidden = false;
        panel.setAttribute("data-arriving", "");
        listEl.scrollTop = top * ROW_H;
        searchIn.focus({ preventScroll: true });
        arriveTimer = setTimeout(() => panel.removeAttribute("data-arriving"), 700);
      } else {
        panel.removeAttribute("data-arriving");
        closeTimer = setTimeout(() => { panel.hidden = true; }, 260);
        if (refocusInput) input.focus({ preventScroll: true });
      }
    }

    function pick(iso) {
      const to = COUNTRIES.find(c => c.iso === iso), from = read(entry.digits, entry.plus, flag).country;
      if (!to) return;
      const digits = to.dial + (from ? entry.digits.slice(from.dial.length) : "");
      flag = iso; cloth.show(iso);
      const cname = nameOf(iso);
      countryBtn.setAttribute("aria-label", cname + ". Choose another country");
      said.textContent = cname;
      setOpen(false);
      take(digits, true, digits.length, true, false, iso);
      input.focus({ preventScroll: true });
    }

    const rowAt = e => {
      const r = rowsEl.getBoundingClientRect(), scale = rowsEl.offsetHeight / r.height || 1;
      return Math.floor((e.clientY - r.top) * scale / ROW_H);
    };
    rowsEl.addEventListener("pointermove", e => {
      const at = rowAt(e);
      if (at !== activeIdx && at >= 0 && at < found.length) {
        activeIdx = at;
        glowEl.style.translate = "0 " + (activeIdx * ROW_H) + "px";
      }
    });
    rowsEl.addEventListener("click", e => {
      const at = rowAt(e);
      if (found[at]) pick(found[at].country.iso);
    });
    searchIn.addEventListener("input", () => {
      found = searchCountries(searchIn.value);
      activeIdx = 0; listEl.scrollTop = 0;
      renderRows(-1);
    });
    searchIn.addEventListener("keydown", e => {
      const go = to => {
        if (!found.length) return;
        activeIdx = Math.min(found.length - 1, Math.max(0, to));
        glowEl.style.translate = "0 " + (activeIdx * ROW_H) + "px";
        if (activeIdx * ROW_H < listEl.scrollTop) listEl.scrollTop = activeIdx * ROW_H;
        else if ((activeIdx + 1) * ROW_H > listEl.scrollTop + listEl.clientHeight) listEl.scrollTop = (activeIdx + 1) * ROW_H - listEl.clientHeight;
      };
      if (e.key === "ArrowDown") { e.preventDefault(); go(activeIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); go(activeIdx - 1); }
      else if (e.key === "PageDown") { e.preventDefault(); go(activeIdx + 5); }
      else if (e.key === "PageUp") { e.preventDefault(); go(activeIdx - 5); }
      else if (e.key === "Enter") { e.preventDefault(); if (found[activeIdx]) pick(found[activeIdx].country.iso); }
      else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); setOpen(false, true); }
    });

    rowEl.addEventListener("pointerdown", e => {
      if (e.target !== input && !e.target.closest("button")) { e.preventDefault(); input.focus({ preventScroll: true }); }
    });
    countryBtn.addEventListener("click", () => setOpen(!open));
    document.addEventListener("pointerdown", e => { if (open && !root.contains(e.target)) setOpen(false); });
    document.addEventListener("selectionchange", () => { if (document.activeElement === input) settle(); });
    input.addEventListener("focus", () => { root.setAttribute("data-focus", ""); setOpen(false); requestAnimationFrame(() => settle(true)); });
    input.addEventListener("blur", () => { root.removeAttribute("data-focus"); settle(); });
    ["select", "keyup", "pointerup"].forEach(ev => input.addEventListener(ev, () => settle()));
  });
})();`
};
