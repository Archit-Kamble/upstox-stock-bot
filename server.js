require("dotenv").config();
const fs = require("fs");
const path = require("path");

let scannerRunning = false;
let scannerInterval = null;
const express = require("express");
const axios = require("axios");
let accessToken = "";

let scanHistory = [];
let autoScan = false;
let scanInProgress = false;

let TRADE_CAPITAL = 50000;

let tradeInProgress = false;

let botState = "STOPPED";

let maxTrades = -1;

let completedTrades = 0;

const STOCKS = [
  // { symbol: "BHARTIARTL", isin: "INE397D01024" },
  // { symbol: "SBIN", isin: "INE062A01020" },
  // { symbol: "NTPC", isin: "INE733E01010" },
  // { symbol: "TECHM", isin: "INE669C01036" },
  // { symbol: "ONGC", isin: "INE213A01029" },
  // { symbol: "TATASTEEL", isin: "INE081A01020" },
  // { symbol: "INDUSINDBK", isin: "INE095A01012" },
  // { symbol: "COALINDIA", isin: "INE522F01014" },
  // { symbol: "BPCL", isin: "INE029A01011" },
  //{ symbol: "CIPLA", isin: "INE059A01026" },
  //{ symbol: "SHRIRAMFIN", isin: "INE721A01047" },
  //{ symbol: "SBILIFE", isin: "INE123W01016" },
  { symbol: "HDFCLIFE", isin: "INE795G01014" },
  { symbol: "UPL", isin: "INE628A01036" },

  //{ symbol: "INDOTHAI", isin: "INE337M01013" },
  //{ symbol: "WAAREERTL", isin: "INE299N01013" },
  { symbol: "RPOWER", isin: "INE614G01033" },
  //{ symbol: "JPPOWER", isin: "INE351F01018" },
  //{ symbol: "GTLINFRA", isin: "INE221H01019" },

  { symbol: "YESBANK", isin: "INE528G01035" },
  //{ symbol: "SOUTHBANK", isin: "INE683A01023" },
  //{ symbol: "UCOBANK", isin: "INE691A01018" },
  //{ symbol: "CENTRALBK", isin: "INE483A01010" },
  //{ symbol: "IOB", isin: "INE565A01014" },

  //{ symbol: "IFCI", isin: "INE039A01010" },
  { symbol: "HUDCO", isin: "INE031A01017" },
  //{ symbol: "NBCC", isin: "INE095N01031" },
  //{ symbol: "RVNL", isin: "INE415G01027" },
  { symbol: "RAILTEL", isin: "INE0DD101019" },
  //{ symbol: "RITES", isin: "INE320J01015" },
  //{ symbol: "IRCON", isin: "INE962Y01021" },
  //{ symbol: "SJVN", isin: "INE002L01015" },
  //{ symbol: "NHPC", isin: "INE848E01016" },
  { symbol: "NLCINDIA", isin: "INE589A01014" },

  //{ symbol: "BHEL", isin: "INE257A01026" },
  //{ symbol: "ENGINERSIN", isin: "INE510A01028" },
  //{ symbol: "MMTC", isin: "INE123F01029" },
  //{ symbol: "SCI", isin: "INE109A01011" },
  //{ symbol: "FACT", isin: "INE188A01015" },
  //{ symbol: "RCF", isin: "INE027A01015" },
  //{ symbol: "GSFC", isin: "INE026A01025" },
  //{ symbol: "GNFC", isin: "INE113A01013" },
  //{ symbol: "DCMSHRIRAM", isin: "INE499A01024" },

  //{ symbol: "HFCL", isin: "INE548A01028" },
  //{ symbol: "ITI", isin: "INE248A01017" },
  //{ symbol: "TEJASNET", isin: "INE010J01012" },

  { symbol: "NETWORK18", isin: "INE870H01013" },
  { symbol: "TRIDENT", isin: "INE064C01022" },
  //{ symbol: "WELCORP", isin: "INE191B01025" },
  //{ symbol: "PRAJIND", isin: "INE074A01025" },

  //{ symbol: "KNRCON", isin: "INE634I01029" },
  { symbol: "ASHOKA", isin: "INE442H01029" },
  { symbol: "PNCINFRA", isin: "INE195J01029" },
  //{ symbol: "HGINFRA", isin: "INE926X01010" },
  { symbol: "SALASAR", isin: "INE170V01027" },
  { symbol: "JWL", isin: "INE209L01016" },
  //{ symbol: "TEXRAIL", isin: "INE621L01012" },
  //{ symbol: "SEQUENT", isin: "INE807F01027" },
  //{ symbol: "MARKSANS", isin: "INE750C01026" },
  { symbol: "CAPACITE", isin: "INE264T01014" },

  //{ symbol: "SUZLON", isin: "INE040H01021" },
  //{ symbol: "IRB", isin: "INE821I01022" },
  //{ symbol: "IDFCFIRSTB", isin: "INE092T01019" },
  //{ symbol: "BANKINDIA", isin: "INE084A01016" },
  //{ symbol: "MAHABANK", isin: "INE457A01014" },
  //{ symbol: "UNIONBANK", isin: "INE692A01016" },
  //{ symbol: "PNB", isin: "INE160A01022" },
  //{ symbol: "CANBK", isin: "INE476A01022" },
  //{ symbol: "IDBI", isin: "INE008A01015" },
  //{ symbol: "SAIL", isin: "INE114A01011" },

  //{ symbol: "NMDC", isin: "INE584A01023" },
  //{ symbol: "VEDL", isin: "INE205A01025" },
  //{ symbol: "MOIL", isin: "INE490G01020" },
  //{ symbol: "HINDCOPPER", isin: "INE531E01026" },
  //{ symbol: "JINDALSTEL", isin: "INE749A01030" },

  { symbol: "KEC", isin: "INE389H01022" },
  { symbol: "PATELENG", isin: "INE244B01030" },
  { symbol: "GRINFRA", isin: "INE201P01022" },
  //{ symbol: "GMRP&UI", isin: "INE776C01039" },

  { symbol: "GPPL", isin: "INE517F01014" },
  { symbol: "REDINGTON", isin: "INE891D01026" },

  //{ symbol: "BIRLASOFT", isin: "INE836A01035" },
  //{ symbol: "CYIENT", isin: "INE136B01020" },
  { symbol: "ZENSARTECH", isin: "INE520A01027" },
  //{ symbol: "SONATSOFTW", isin: "INE269A01021" },
  //{ symbol: "NEWGEN", isin: "INE619B01017" },
  { symbol: "INTELLECT", isin: "INE306R01017" },
  //{ symbol: "TANLA", isin: "INE483C01032" },
  //{ symbol: "ROUTE", isin: "INE450U01017" },
  //{ symbol: "RATEGAIN", isin: "INE0CLI01024" },
  { symbol: "AFFLE", isin: "INE00WC01027" },

  //{ symbol: "ASTERDM", isin: "INE914M01019" },
  //{ symbol: "NARAYANA", isin: "INE410P01011" },
  { symbol: "KIMS", isin: "INE967H01025" },
  //{ symbol: "GLENMARK", isin: "INE935A01035" },
  { symbol: "NATCOPHARM", isin: "INE987B01026" },
  //{ symbol: "AJANTPHARM", isin: "INE031B01049" },
  //{ symbol: "ERIS", isin: "INE406M01024" },
  //{ symbol: "CAPLIPOINT", isin: "INE475E01026" },

  //{ symbol: "CANFINHOME", isin: "INE477A01020" },
  { symbol: "REPCOHOME", isin: "INE612J01015" },
  //{ symbol: "AAVAS", isin: "INE216P01012" },
  { symbol: "HOMEFIRST", isin: "INE481N01025" },
  { symbol: "APTUS", isin: "INE852O01025" },

  //{ symbol: "POLICYBZR", isin: "INE417T01026" },
  //{ symbol: "CARTRADE", isin: "INE290S01011" },
  { symbol: "MAPMYINDIA", isin: "INE0BV301023" },
  //{ symbol: "CMSINFO", isin: "INE925R01014" },
  { symbol: "BLS", isin: "INE153T01027" },

  { symbol: "GENUSPOWER", isin: "INE955D01029" },
  { symbol: "SYRMA", isin: "INE0DYJ01015" },
  //{ symbol: "DIXON", isin: "INE935N01020" },
  //{ symbol: "KAYNES", isin: "INE918Z01012" },
  { symbol: "LATENTVIEW", isin: "INE0I7C01011" },

  //{ symbol: "DATAPATTNS", isin: "INE0IX101010" },
  { symbol: "KPITTECH", isin: "INE04I401011" },
  //{ symbol: "COFORGE", isin: "INE591G01017" },
  { symbol: "FSL", isin: "INE684F01012" },

  //{ symbol: "EASEMYTRIP", isin: "INE07O001026" },

  { symbol: "JKPAPER", isin: "INE789E01012" },
  //{ symbol: "JKLAKSHMI", isin: "INE786A01032" },
  { symbol: "JKTYRE", isin: "INE573A01042" },

  //{ symbol: "RALLIS", isin: "INE613A01020" },
  { symbol: "CHAMBLFERT", isin: "INE085A01013" },
  { symbol: "DEEPAKNTR", isin: "INE288B01029" },
  //{ symbol: "BALRAMCHIN", isin: "INE119A01028" },
  //{ symbol: "KRBL", isin: "INE001B01026" },

  //{ symbol: "AVANTIFEED", isin: "INE871C01038" },
  { symbol: "GREENPANEL", isin: "INE08ZM01014" },

  //{ symbol: "IRFC", isin: "INE053F01010" },
  //{ symbol: "IREDA", isin: "INE202E01016" },
  { symbol: "PFC", isin: "INE134E01011" },
  //{ symbol: "RECLTD", isin: "INE020B01018" },
  //{ symbol: "PTC", isin: "INE877F01012" },
  { symbol: "NCC", isin: "INE868B01028" },

  // { symbol: "TATAPOWER", isin: "INE245A01021" },
  //{ symbol: "CESC", isin: "INE486A01021" },
  { symbol: "TORNTPOWER", isin: "INE813H01021" },

  { symbol: "LICHSGFIN", isin: "INE115A01026" },
  { symbol: "PNBHOUSING", isin: "INE572E01012" },

  //{ symbol: "BLUEDART", isin: "INE233B01017" },
  //{ symbol: "MAHLOG", isin: "INE766P01016" },
  //{ symbol: "VRLLOG", isin: "INE366I01010" },

  //{ symbol: "AIAENG", isin: "INE212H01026" },
  //{ symbol: "SKFINDIA", isin: "INE640A01023" },
  //{ symbol: "TIMKEN", isin: "INE325A01013" },

  { symbol: "THERMAX", isin: "INE152A01029" },
  //{ symbol: "KEI", isin: "INE878B01027" },
  // { symbol: "POLYCAB", isin: "INE455K01017" },

  //{ symbol: "VAKRANGEE", isin: "INE051B01021" },
  //{ symbol: "JPASSOCIAT", isin: "INE455F01025" },
  //{ symbol: "GVKPIL", isin: "INE251H01024" },
  //{ symbol: "GTL", isin: "INE043A01012" },
  { symbol: "ALOKINDS", isin: "INE270A01029" },
  //{ symbol: "TVSELECT", isin: "INE236G01019" },
  //{ symbol: "ORIENTCEM", isin: "INE876N01018" },
  //{ symbol: "JPOLYINVST", isin: "INE147P01019" },
  //{ symbol: "DENORA", isin: "INE244A01016" },
  //{ symbol: "DISHTV", isin: "INE836F01026" },
];

const marginData = {};

const app = express();

app.use(express.json());

const PORT = 5000;

app.get("/", (req, res) => {
  res.send(`
        <h1>📈 Stock Arbitrage Bot</h1>

        <a href="/login">
            <button>Login With Upstox</button>
        </a>
    `);
});

app.get("/login", (req, res) => {
  const authUrl =
    `https://api.upstox.com/v2/login/authorization/dialog` +
    `?response_type=code` +
    `&client_id=${process.env.UPSTOX_API_KEY}` +
    `&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}`;

  console.log("CLIENT ID =", process.env.UPSTOX_API_KEY);
  console.log("REDIRECT URI =", process.env.REDIRECT_URI);
  console.log("AUTH URL =", authUrl);

  res.redirect(authUrl);
});

app.get("/callback", async (req, res) => {
  try {
    const code = req.query.code;

    console.log("CODE EXISTS:", !!code);
    console.log("CODE LENGTH:", code?.length);

    const response = await axios.post(
      "https://api.upstox.com/v2/login/authorization/token",
      new URLSearchParams({
        code: code,
        client_id: process.env.UPSTOX_API_KEY,
        client_secret: process.env.UPSTOX_API_SECRET,
        redirect_uri: process.env.REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    console.log("ORDER RESPONSE", JSON.stringify(response.data, null, 2));

    accessToken = response.data.access_token;

    await updateMarginData();

    await loadMarginData();

    console.log("ACCESS TOKEN RECEIVED");
    console.log("TOKEN LENGTH:", accessToken?.length);

    res.redirect("/dashboard");
  } catch (error) {
    console.log("ERROR:");

    if (error.response) {
      console.log(error.response.data);
    } else {
      console.log(error.message);
    }

    res.send("Token Generation Failed");
  }
});

app.get("/check-ip", async (req, res) => {
  const response = await axios.get("https://api.upstox.com/v2/user/ip", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  res.json(response.data);
});

app.get("/dashboard", async (req, res) => {
  console.log("DASHBOARD TOKEN LENGTH:", accessToken?.length);
  try {
    res.send(`
    <h1>Stock Arbitrage Bot</h1>

    <h2>🟢 Connected</h2>

    <hr>

<h2>
REAL TRADING
</h2>

<input
  id="tradeCount"
  type="number"
  value="-1"
/>

<button
  onclick="startRealTrading()"
>
START TRADING
</button>

<button
  onclick="stopRealTrading()"
>
STOP TRADING
</button>

    <h3>
  User:
  <span id="userName">
    Loading...
  </span>
</h3>

    <h3>
  Balance:
  <span id="balance">
    Loading...
  </span>
</h3>

    <h3>Stocks Monitoring: ${STOCKS.length}</h3>
    <h3>
Scanner:
<span id="scannerStatus">
Stopped
</span>
</h3>
    <hr>

<button onclick="startScan()">
Start Scan
</button>

<button onclick="stopScan()">
Stop Scan
</button>

<br><br>

Trade Capital

<input
  id="capital"
  type="number"
  value="${TRADE_CAPITAL}"
/>

<button onclick="saveCapital()">
Save Capital
</button>

<br><br>

<button onclick="getCapital()">
Show Capital
</button>

<pre id="output"></pre>

    <hr>
      <h2>Manual Trading</h2>

<input
  id="tradeSymbol"
  placeholder="Stock Symbol"
/>

<input
  id="tradeQty"
  type="number"
  placeholder="Quantity"
/>

<select id="tradeExchange">
  <option value="NSE">NSE</option>
  <option value="BSE">BSE</option>
</select>

<select id="tradeAction">
  <option value="BUY">BUY</option>
  <option value="SELL">SELL</option>
</select>

<select id="tradeProduct">
  <option value="I">INTRADAY</option>
  <option value="D">DELIVERY</option>
</select>

<select id="tradeOrderType">
  <option value="MARKET">MARKET</option>
  <option value="LIMIT">LIMIT</option>
</select>

<button onclick="executeTrade()">
  Execute Trade
</button>
    <h3>Current Opportunity</h3>

    <p>None</p>

    <hr>

    <h3>History</h3>

    <p>0 Trades</p>

    <hr>

    <a href="/profile">Test Profile API</a>

<script>


async function startRealTrading() {

  const count =
    document.getElementById(
      "tradeCount"
    ).value;

  await fetch(
    "/start-real-trading",
    {
      method:"POST",
      headers:{
        "Content-Type":
        "application/json"
      },
      body: JSON.stringify({
        count
      })
    }
  );
}

async function stopRealTrading() {

  await fetch(
    "/stop-real-trading"
  );
}

async function startScan() {

  const res =
    await fetch("/start-scan");

  document.getElementById("output")
    .innerText =
    await res.text();
    document.getElementById(
  "scannerStatus"
).innerText = "Running";

}

async function stopScan() {

  const res =
    await fetch("/stop-scan");

  document.getElementById("output")
    .innerText =
    await res.text();
    document.getElementById(
  "scannerStatus"
).innerText = "Stopped";

}

async function getCapital() {

  const res =
    await fetch("/capital");

  const data =
    await res.json();

  document.getElementById("output")
    .innerText =
    JSON.stringify(
      data,
      null,
      2
    );

}

async function saveCapital() {

  const capital =
    document.getElementById("capital")
      .value;

  const res =
    await fetch(
      "/set-capital",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          capital
        })
      }
    );

  const data =
    await res.json();

  document.getElementById("output")
    .innerText =
    JSON.stringify(
      data,
      null,
      2
    );

}

async function loadProfile() {

  try {

    const res = await fetch("/profile");

    const data = await res.json();

    document.getElementById("userName").innerText =
      data.data.user_name;

  } catch (e) {

    document.getElementById("userName").innerText =
      "Error";

  }

}

loadProfile();

async function loadBalance() {

  try {

    const res =
      await fetch("/balance");

    const data =
      await res.json();

    const balance =
      data.data.equity.available_margin;

    document.getElementById("balance")
      .innerText =
      "₹ " + balance;

  } catch {

    document.getElementById("balance")
      .innerText =
      "Error";

  }

}
loadBalance();

async function executeTrade() {

  const product =
  document.getElementById("tradeProduct").value;

const orderType =
  document.getElementById("tradeOrderType").value;

  const symbol =
    document.getElementById("tradeSymbol").value;

  const qty =
    document.getElementById("tradeQty").value;

  const exchange =
    document.getElementById("tradeExchange").value;

  const action =
    document.getElementById("tradeAction").value;

  const response = await fetch(
    "/manual-trade",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symbol,
        qty,
        exchange,
        action,
        product,
        orderType
      }),
    }
  );

  const data = await response.json();

  alert(
    JSON.stringify(data, null, 2)
  );
}

</script>
`);
  } catch (error) {
    console.log(error);

    res.send("Dashboard Error");
  }
});

app.get("/stop-real-trading", (req, res) => {
  botState = "STOPPED";

  tradeInProgress = false;

  res.json({
    success: true,
  });
});

app.get("/profile", async (req, res) => {
  console.log("PROFILE TOKEN LENGTH:", accessToken?.length);

  try {
    const response = await axios.get("https://api.upstox.com/v2/user/profile", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    console.log("PROFILE SUCCESS");
    console.log(response.data);

    res.json(response.data);
  } catch (error) {
    console.log("PROFILE ERROR");

    if (error.response) {
      console.log(error.response.data);
    } else {
      console.log(error.message);
    }

    res.send("Profile API Failed");
  }
});

app.post("/start-real-trading", (req, res) => {
  console.log("START REAL TRADING CLICKED");
  console.log("BODY =", req.body);

  maxTrades = Number(req.body.count);

  completedTrades = 0;

  botState = "SCANNING";

  console.log("BOT STATE SET TO =", botState);

  res.json({ success: true });
});

function getInstrumentToken(symbol, exchange) {
  const stock = STOCKS.find(
    (s) => s.symbol.toUpperCase() === symbol.toUpperCase(),
  );

  if (!stock) {
    throw new Error(`Stock not found: ${symbol}`);
  }

  return `${exchange}_EQ|${stock.isin}`;
}

async function getOrderDetails(orderId) {
  const response = await axios.get(
    `https://api.upstox.com/v2/order/details?order_id=${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return response.data;
}

async function loadMarginData() {
  try {
    const data = fs.readFileSync("marginData.json", "utf8");

    Object.assign(marginData, JSON.parse(data));

    console.log("Margin data loaded");
  } catch {
    console.log("marginData.json not found");
  }
}

async function updateMarginData() {
  console.log("UPDATING MARGIN DATA...");

  for (const stock of STOCKS) {
    try {
      const nseToken = `NSE_EQ|${stock.isin}`;

      const bseToken = `BSE_EQ|${stock.isin}`;

      const nseMarginResponse = await axios.post(
        "https://api.upstox.com/v2/charges/margin",
        {
          instruments: [
            {
              instrument_key: nseToken,
              quantity: 1,
              transaction_type: "BUY",
              product: "I",
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      const bseMarginResponse = await axios.post(
        "https://api.upstox.com/v2/charges/margin",
        {
          instruments: [
            {
              instrument_key: bseToken,
              quantity: 1,
              transaction_type: "BUY",
              product: "I",
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      const nseMargin = nseMarginResponse.data.data.required_margin;

      const bseMargin = bseMarginResponse.data.data.required_margin;

      marginData[stock.symbol] = {
        nseMargin,
        bseMargin,

        effectiveMargin: nseMargin + bseMargin,
      };

      console.log(stock.symbol, marginData[stock.symbol]);
    } catch (error) {
      console.log("MARGIN FAILED:", stock.symbol);
    }
  }

  fs.writeFileSync("marginData.json", JSON.stringify(marginData, null, 2));

  console.log("MARGIN DATA SAVED");
}

async function placeRealOrder({ symbol, qty, exchange, action }) {
  console.log("PLACE REAL ORDER CALLED", {
    action,
    exchange,
    symbol,
  });
  const instrumentToken = getInstrumentToken(symbol, exchange);

  const payload = {
    quantity: Number(qty),
    product: "I",
    validity: "DAY",
    price: 0,
    instrument_token: instrumentToken,
    order_type: "MARKET",
    transaction_type: action,
    disclosed_quantity: 0,
    trigger_price: 0,
    is_amo: false,
  };

  fs.appendFileSync(
    "orderPayloads.json",
    JSON.stringify({
      timestamp: new Date().toISOString(),
      symbol,
      exchange,
      action,
      payload,
    }) + ",\n",
  );

  console.log("ORDER PAYLOAD", JSON.stringify(payload, null, 2));

  // const orderResponse = await axios.post(
  //   "https://api.upstox.com/v2/order/place",
  //   {
  //     quantity: Number(qty),

  //     product: "I",

  //     validity: "DAY",

  //     price: 0,

  //     instrument_token: instrumentToken,

  //     order_type: "MARKET",

  //     transaction_type: action,

  //     disclosed_quantity: 0,

  //     trigger_price: 0,

  //     is_amo: false,
  //   },
  //   {
  //     headers: {
  //       Authorization: `Bearer ${accessToken}`,
  //       "Content-Type": "application/json",
  //     },
  //   },
  // );
  console.log(JSON.stringify(payload, null, 2));
  console.log("SENDING REQUEST", action);
  const orderResponse = await axios.post(
    "https://api.upstox.com/v2/order/place",
    payload,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );
  console.log("REQUEST ACCEPTED", action);

  return orderResponse.data.data.order_id;
}

app.post("/manual-trade", async (req, res) => {
  const serverReceivedTimestamp = Date.now();
  try {
    const startTime = Date.now();

    const { symbol, qty, exchange, action, product, orderType } = req.body;

    const instrumentToken = getInstrumentToken(symbol, exchange);

    const quoteResponse = await axios.get(
      "https://api.upstox.com/v2/market-quote/quotes",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          instrument_key: instrumentToken,
        },
      },
    );

    const quoteKey = `${exchange}_EQ:${symbol}`;

    const requestPrice = quoteResponse.data.data[quoteKey].last_price;

    const requestTime = Date.now();

    console.log("PLACING ORDER");

    console.log({
      symbol,
      qty,
      exchange,
      action,
      product,
      orderType,
      instrumentToken,
    });

    const payload = {
      quantity: Number(qty),
      product: product,
      validity: "DAY",
      price: 0,
      tag: "MANUAL_TRADE",
      instrument_token: instrumentToken,
      order_type: orderType,
      transaction_type: action,
      disclosed_quantity: 0,
      trigger_price: 0,
      is_amo: false,
    };

    console.log("MANUAL PAYLOAD");
    console.log(JSON.stringify(payload, null, 2));

    fs.appendFileSync(
      "orderPayloads.json",
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          symbol,
          exchange,
          action,
          payload,
        },
        null,
        2,
      ) + "\n",
    );

    const orderResponse = await axios.post(
      "https://api.upstox.com/v2/order/place",
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    console.log("ORDER RESPONSE:", JSON.stringify(orderResponse.data, null, 2));

    const acceptedTime = Date.now();

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const details = await getOrderDetails(orderResponse.data.data.order_id);

    const filledTime = Date.now();
    const fillLatencyMs = filledTime - requestTime;

    const actualPrice = Number(details.data.average_price);

    const slippage =
      action === "BUY"
        ? actualPrice - requestPrice
        : requestPrice - actualPrice;

    console.log(JSON.stringify(details, null, 2));

    const trade = {
      timestamp: new Date().toISOString(),

      serverReceivedTimestamp,

      symbol,
      qty,
      exchange,
      action,

      product,
      orderType,

      requestPrice,

      actualPrice,

      slippage,

      requestTime,

      acceptedTime,

      filledTime,

      acceptedLatencyMs: acceptedTime - requestTime,

      fillLatencyMs,

      filledQuantity: details.data.filled_quantity,

      orderId: orderResponse.data.data.order_id,

      orderTimestamp: details.data.order_timestamp,

      exchangeTimestamp: details.data.exchange_timestamp,

      upstoxStatus: details.data.status,

      upstoxOrderType: details.data.order_type,

      averagePrice: details.data.average_price,

      exchange: details.data.exchange,
    };

    let trades = [];

    try {
      const data = fs.readFileSync("buySellLatencyChecker.json", "utf8");

      trades = data.trim() ? JSON.parse(data) : [];
    } catch {
      trades = [];
    }

    trades.push(trade);

    fs.writeFileSync(
      "buySellLatencyChecker.json",
      JSON.stringify(trades, null, 2),
    );

    console.log({
      requestPrice,
      actualPrice,
      slippage,
      acceptedLatencyMs: acceptedTime - requestTime,
      fillLatencyMs,
    });

    res.json({
      success: true,
      trade,
    });
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
});

// app.post("/manual-trade", (req, res) => {
//   try {
//     const trade = {
//       timestamp: new Date().toISOString(),

//       symbol: req.body.symbol,

//       qty: Number(req.body.qty),

//       exchange: req.body.exchange,

//       action: req.body.action,

//       product: req.body.product,

//       orderType: req.body.orderType,

//       status: "MANUAL_REQUEST",
//     };
//     let trades = [];

//     try {
//       const data = fs.readFileSync("buySellLatencyChecker.json", "utf8");

//       trades = data.trim() ? JSON.parse(data) : [];
//     } catch {
//       trades = [];
//     }

//     trades.push(trade);

//     fs.writeFileSync(
//       "buySellLatencyChecker.json",
//       JSON.stringify(trades, null, 2),
//     );

//     console.log("MANUAL TRADE:", trade);

//     res.json({
//       success: true,
//       trade,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });
// app.post("/manual-trade", (req, res) => {

//   console.log("REQ BODY =", req.body);

//   res.json({
//     success: true,
//     body: req.body
//   });

// });

// app.post("/manual-trade", async (req, res) => {
//   try {
//     console.log("BODY =", req.body);
//     const { symbol, qty, exchange, action } = req.body;

//     if (!symbol || !qty || !exchange || !action) {
//       return res.status(400).json({
//         success: false,
//         message: "Missing required fields",
//       });
//     }

//     const trade = {
//       timestamp: new Date().toISOString(),
//       symbol,
//       qty: Number(qty),
//       exchange,
//       action,
//       status: "PAPER_MODE",
//     };

//     const filePath = "./buySellLatencyChecker.json";

//     let trades = [];

//     if (fs.existsSync(filePath)) {
//       const content = fs.readFileSync(filePath, "utf8");

//       if (content.trim()) {
//         trades = JSON.parse(content);
//       }
//     }

//     trades.push(trade);

//     fs.writeFileSync(filePath, JSON.stringify(trades, null, 2));

//     console.log("MANUAL TRADE:", trade);

//     res.json({
//       success: true,
//       trade,
//     });
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });

app.get("/test-order", async (req, res) => {
  try {
    const startTime = Date.now();

    const orderResponse = await axios.post(
      "https://api.upstox.com/v2/order/place",
      {
        quantity: 1,
        product: "D",
        validity: "DAY",
        price: 0,
        tag: "LATENCY_TEST",
        instrument_token: "NSE_EQ|INE062A01020", // SBIN
        order_type: "MARKET",
        transaction_type: "BUY",
        disclosed_quantity: 0,
        trigger_price: 0,
        is_amo: false,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    const acceptedTime = Date.now();

    res.json({
      orderId: orderResponse.data.data.order_id,
      acceptanceLatencyMs: acceptedTime - startTime,
    });
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.status(500).json(error.response?.data || error.message);
  }
});

app.get("/order/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.upstox.com/v2/order/details?order_id=${req.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    res.json(response.data);
  } catch (error) {
    res.status(500).json(error.response?.data);
  }
});

app.get("/balance", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.upstox.com/v2/user/get-funds-and-margin",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    res.json(response.data);
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.status(500).json({
      error: "Balance Fetch Failed",
    });
  }
});

app.get("/test-quote", async (req, res) => {
  try {
    console.log("TEST QUOTE ROUTE HIT");

    const response = await axios.get(
      "https://api.upstox.com/v2/market-quote/quotes",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          instrument_key: "NSE_EQ|INE002A01018",
        },
      },
    );

    console.log(response.data);

    res.json(response.data);
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.send("Quote API Failed");
  }
});

app.get("/test-dual", async (req, res) => {
  console.log("TOKEN EXISTS:", !!accessToken);
  console.log("TOKEN LENGTH:", accessToken?.length);
  try {
    const response = await axios.get(
      "https://api.upstox.com/v2/market-quote/quotes",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          instrument_key: "NSE_EQ|INE002A01018,BSE_EQ|INE002A01018",
        },
      },
    );

    console.log(response.data);

    res.json(response.data);
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.send("Dual Quote Failed");
  }
});

// function calculateDepthOpportunity(buyLevels, sellLevels, capital) {
//   let capitalLeft = capital;

//   let totalQty = 0;

//   let totalBuyValue = 0;

//   let totalSellValue = 0;

//   for (let i = 0; i < 5; i++) {
//     const buy = buyLevels[i];

//     const sell = sellLevels[i];

//     if (!buy || !sell) {
//       break;
//     }

//     if (
//       buy.price <= 0 ||
//       sell.price <= 0 ||
//       buy.quantity <= 0 ||
//       sell.quantity <= 0
//     ) {
//       continue;
//     }

//     const spread = sell.price - buy.price;

//     if (spread <= 0) {
//       break;
//     }

//     const availableQty = Math.min(buy.quantity, sell.quantity);

//     const affordableQty = Math.floor(capitalLeft / buy.price);

//     const tradableQty = opportunity.totalQty;

//     const grossProfit = opportunity.grossProfit;

//     const estimatedCharges = opportunity.charges;

//     const netProfit = opportunity.netProfit;

//     const turnover = opportunity.turnover;

//     const roiPercent = turnover > 0 ? (netProfit / turnover) * 100 : 0;

//     const shouldTrade = netProfit > 0;

//     const qty = Math.min(availableQty, affordableQty);

//     if (qty <= 0) {
//       break;
//     }

//     totalQty += qty;

//     totalBuyValue += qty * buy.price;

//     totalSellValue += qty * sell.price;

//     capitalLeft -= qty * buy.price;
//   }

//   return {
//     totalQty,
//     totalBuyValue,
//     totalSellValue,
//     capitalUsed: totalBuyValue,
//     grossProfit: totalSellValue - totalBuyValue,
//   };
// }

function calculateChargesFromTurnover(buyValue, sellValue) {
  const turnover = buyValue + sellValue;

  const buyBrokerage = Math.min(20, buyValue * 0.0005);

  const sellBrokerage = Math.min(20, sellValue * 0.0005);

  const brokerage = buyBrokerage + sellBrokerage;

  const stt = sellValue * 0.00025;

  const exchangeCharges = turnover * 0.0000307;

  const sebiCharges = turnover * 0.000001;

  const stampDuty = buyValue * 0.00003;

  const gst = (brokerage + exchangeCharges + sebiCharges) * 0.18;

  return brokerage + stt + exchangeCharges + sebiCharges + stampDuty + gst;
}

function savePaperTrade(trade) {
  let trades = [];

  try {
    const data = fs.readFileSync("papertrading.json", "utf8");

    try {
      trades = data.trim() ? JSON.parse(data) : [];
    } catch {
      trades = [];
    }
  } catch {
    trades = [];
  }

  trades.push(trade);

  fs.writeFileSync("papertrading.json", JSON.stringify(trades, null, 2));
}

function paperTradeExists(stock) {
  try {
    const data = fs.readFileSync("papertrading.json", "utf8");

    try {
      const trades = data.trim() ? JSON.parse(data) : [];

      return trades.some((t) => t.stock === stock && t.status === "OPEN");
    } catch {
      return false;
    }

    return trades.some((t) => t.stock === stock && t.status === "OPEN");
  } catch {
    return false;
  }
}

function saveScan(scanRecord) {
  try {
    let data = [];

    if (fs.existsSync("data.json")) {
      const fileContent = fs.readFileSync("data.json", "utf8");

      if (fileContent && fileContent.trim()) {
        data = JSON.parse(fileContent);
      }
    }

    data.push(scanRecord);
    let marginScans = [];

    try {
      marginScans = JSON.parse(fs.readFileSync("marginDataScans.json", "utf8"));
    } catch {}

    marginScans.push(scanRecord);

    fs.writeFileSync(
      "marginDataScans.json",
      JSON.stringify(marginScans, null, 2),
    );

    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
  } catch (error) {
    console.log("SAVE ERROR:", error.message);
  }
}

function saveSyrmaDebug(data) {
  const file = path.join(__dirname, "syrma.json");

  let existing = [];

  try {
    existing = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {}

  existing.push(data);

  if (existing.length > 2000) {
    existing = existing.slice(-2000);
  }

  fs.writeFileSync(file, JSON.stringify(existing, null, 2));
}

function saveDebug(data) {
  const file = path.join(__dirname, "debug.json");

  let existing = [];

  try {
    existing = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {}

  existing.push(data);

  if (existing.length > 5000) {
    existing = existing.slice(-5000);
  }

  fs.writeFileSync(file, JSON.stringify(existing, null, 2));
}

// function saveScan(scanRecord) {

//   try {
//     let data = [];

//     if (fs.existsSync("data.json")) {
//       const fileContent = fs.readFileSync("data.json", "utf8");

//       data = JSON.parse(fileContent);
//     }

//     data.push(scanRecord);

//     fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
//   } catch (error) {
//     console.log("SAVE ERROR:", error.message);
//   }
// }

// app.get("/start-scan", (req,res)=>{
//     autoScan = true;
//     res.send("Auto Scanner Started");
// });

// app.get("/stop-scan", (req,res)=>{
//     autoScan = false;
//     res.send("Auto Scanner Stopped");
// });

function calculateDepthOpportunity(
  buyLevels,
  sellLevels,
  capital,
  marginPerShare,
) {
  let buyIndex = 0;
  let sellIndex = 0;

  let remainingCapital = capital;

  let totalQty = 0;

  let totalBuyValue = 0;
  let totalSellValue = 0;

  let bestResult = null;

  while (buyIndex < buyLevels.length && sellIndex < sellLevels.length) {
    const buyLevel = buyLevels[buyIndex];
    const sellLevel = sellLevels[sellIndex];

    if (buyLevel.price <= 0 || sellLevel.price <= 0) {
      break;
    }

    const spread = sellLevel.price - buyLevel.price;

    if (spread <= 0) {
      break;
    }

    const maxQtyFromCapital = Math.floor(remainingCapital / marginPerShare);

    if (maxQtyFromCapital <= 0) {
      break;
    }

    const qty = Math.min(
      buyLevel.quantity,
      sellLevel.quantity,
      maxQtyFromCapital,
    );

    if (qty <= 0) {
      break;
    }

    totalQty += qty;

    totalBuyValue += qty * buyLevel.price;

    totalSellValue += qty * sellLevel.price;

    remainingCapital -= qty * marginPerShare;

    const turnover = totalBuyValue + totalSellValue;

    const grossProfit = totalSellValue - totalBuyValue;

    const charges = calculateChargesFromTurnover(totalBuyValue, totalSellValue);

    const netProfit = grossProfit - charges;

    if (!bestResult || netProfit > bestResult.netProfit) {
      bestResult = {
        totalQty,

        totalBuyValue,

        totalSellValue,

        turnover,

        grossProfit,

        charges,

        netProfit,

        levelsUsed: Math.max(buyIndex + 1, sellIndex + 1),

        averageBuyPrice: totalBuyValue / totalQty,

        averageSellPrice: totalSellValue / totalQty,

        // expectedAverageBuyPrice: opportunity.averageBuyPrice,

        // expectedAverageSellPrice: opportunity.averageSellPrice,
      };
    }

    buyLevel.quantity -= qty;
    sellLevel.quantity -= qty;

    if (buyLevel.quantity === 0) {
      buyIndex++;
    }

    if (sellLevel.quantity === 0) {
      sellIndex++;
    }
  }

  if (bestResult) {
    // console.log("DEPTH RESULT");
    // console.log({
    //   qty: bestResult.totalQty,
    //   avgBuy: bestResult.totalBuyValue / bestResult.totalQty,
    //   avgSell: bestResult.totalSellValue / bestResult.totalQty,
    //   grossProfit: bestResult.grossProfit,
    //   netProfit: bestResult.netProfit,
    //   levelsUsed: bestResult.levelsUsed,
    // });
  }

  return bestResult;
}

app.get("/scan-data", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync("data.json", "utf8"));

    res.json(data);
  } catch (error) {
    res.json([]);
  }
});

// async function scanMarket() {
//   // paste code from /scan here

//   return results;
// }

// async function runScan() {
//   // Entire scan logic
//   app.get("/scan", async (req, res) => {
//     const scanStart = Date.now();

//     try {
//       let instrumentKeys = [];

//       for (const stock of STOCKS) {
//         instrumentKeys.push(`NSE_EQ|${stock.isin}`);

//         instrumentKeys.push(`BSE_EQ|${stock.isin}`);
//       }

//       const response = await axios.get(
//         "https://api.upstox.com/v2/market-quote/quotes",
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//           params: {
//             instrument_key: instrumentKeys.join(","),
//           },
//         },
//       );

//       const quoteData = response.data.data;
//       console.log(Object.keys(quoteData));

//       const results = [];

//       for (const stock of STOCKS) {
//         const nseKey = `NSE_EQ:${stock.symbol}`;

//         const bseKey = `BSE_EQ:${stock.symbol}`;

//         const nse = quoteData[nseKey];

//         const bse = quoteData[bseKey];

//         if (!nse || !bse) {
//           results.push({
//             stock: stock.symbol,
//             shouldTrade: false,
//             reason: "Quote Missing",
//           });

//           continue;
//         }

//         if (
//           !nse.depth.buy.length ||
//           !nse.depth.sell.length ||
//           !bse.depth.buy.length ||
//           !bse.depth.sell.length
//         ) {
//           continue;
//         }

//         const nseBid = nse.depth.buy[0].price;

//         const nseAsk = nse.depth.sell[0].price;

//         const bseBid = bse.depth.buy[0].price;

//         const bseAsk = bse.depth.sell[0].price;

//         if (nseBid <= 0 || nseAsk <= 0 || bseBid <= 0 || bseAsk <= 0) {
//           continue;
//         }

//         const opportunityA = calculateDepthOpportunity(
//           JSON.parse(JSON.stringify(nse.depth.sell)),
//           JSON.parse(JSON.stringify(bse.depth.buy)),
//           50000,
//         );

//         const opportunityB = calculateDepthOpportunity(
//           JSON.parse(JSON.stringify(bse.depth.sell)),
//           JSON.parse(JSON.stringify(nse.depth.buy)),
//           50000,
//         );

//         let trade = null;
//         let opportunity = null;

//         if (
//           opportunityA &&
//           (!opportunityB || opportunityA.netProfit > opportunityB.netProfit)
//         ) {
//           trade = {
//             buyExchange: "NSE",
//             sellExchange: "BSE",

//             buyPrice: nse.depth.sell[0].price,
//             sellPrice: bse.depth.buy[0].price,

//             spread: bse.depth.buy[0].price - nse.depth.sell[0].price,
//           };

//           opportunity = opportunityA;
//         } else if (opportunityB) {
//           trade = {
//             buyExchange: "BSE",
//             sellExchange: "NSE",

//             buyPrice: bse.depth.sell[0].price,
//             sellPrice: nse.depth.buy[0].price,

//             spread: nse.depth.buy[0].price - bse.depth.sell[0].price,
//           };

//           opportunity = opportunityB;
//         }

//         if (!trade || !opportunity) {
//           results.push({
//             stock: stock.symbol,
//             shouldTrade: false,
//             reason: "No profitable depth opportunity",
//           });

//           continue;
//         }

//         // if (trade.buyExchange === "NSE") {
//         //   opportunity = calculateDepthOpportunity(
//         //     nse.depth.sell,
//         //     bse.depth.buy,
//         //     capital,
//         //   );
//         // } else {
//         //   opportunity = calculateDepthOpportunity(
//         //     bse.depth.sell,
//         //     nse.depth.buy,
//         //     capital,
//         //   );
//         // }

//         const tradableQty = opportunity.totalQty;

//         if (tradableQty <= 0) {
//           results.push({
//             stock: stock.symbol,
//             shouldTrade: false,
//             reason: "Insufficient Quantity",
//           });

//           continue;
//         }

//         const grossProfit = opportunity.grossProfit;

//         const estimatedCharges = calculateChargesFromTurnover(
//           opportunity.totalBuyValue,
//           opportunity.totalSellValue,
//         );

//         const safetyBuffer = 0;

//         const netProfit = grossProfit - estimatedCharges - safetyBuffer;
//         const turnover = opportunity.totalBuyValue + opportunity.totalSellValue;

//         const roiPercent = turnover > 0 ? (netProfit / turnover) * 100 : 0;

//         const shouldTrade = netProfit > 0;

//         console.log({
//           stock: stock.symbol,
//           levelsUsed: opportunity.levelsUsed,
//           qty: opportunity.totalQty,
//           grossProfit,
//           estimatedCharges,
//           netProfit,
//         });

//         results.push({
//           stock: stock.symbol,

//           buyExchange: trade.buyExchange,

//           sellExchange: trade.sellExchange,

//           buyPrice: trade.buyPrice,

//           sellPrice: trade.sellPrice,

//           spread: Number(trade.spread.toFixed(2)),

//           // availableQty: tradableQty,
//           // capitalQty: Math.floor(capital / trade.buyPrice),

//           totalQty: opportunity.totalQty,

//           levelsUsed: opportunity.levelsUsed,

//           turnover,

//           tradableQty,

//           grossProfit: Number(grossProfit.toFixed(2)),

//           estimatedCharges: Number(estimatedCharges.toFixed(2)),

//           safetyBuffer,

//           netProfit: Number(netProfit.toFixed(2)),
//           turnover: Number(turnover.toFixed(2)),

//           roiPercent: Number(roiPercent.toFixed(4)),

//           shouldTrade,
//         });

//         if (opportunity) {
//           saveScan({
//             timestamp: new Date().toISOString(),
//             stock: stock.symbol,
//             buyExchange: trade.buyExchange,
//             sellExchange: trade.sellExchange,
//             spread: trade.spread,
//             grossProfit,
//             estimatedCharges,
//             netProfit,
//             roiPercent,
//             shouldTrade,
//             latencyMs: 0,
//           });
//         }
//       }

//       const latency = Date.now() - scanStart;

//       console.log("SCAN LATENCY:", latency, "ms");

//       scanHistory.push({
//         time: new Date(),

//         count: results.length,

//         latency,
//       });

//       const opportunities = results.filter((x) => x.shouldTrade);

//       console.log("TOTAL STOCKS:", results.length);

//       if (opportunities.length > 0) {
//         console.log("LIVE OPPORTUNITIES");

//         opportunities.forEach((op) => {
//           console.log(op);
//         });
//       }

//       results.forEach((r) => {
//         r.latencyMs = latency;
//       });

//       results.sort(
//         (a, b) => (b.netProfit || -999999) - (a.netProfit || -999999),
//       );

//       res.json(results);
//     } catch (error) {
//       console.log(error.response?.data || error.message);

//       res.send("Multi Scan Failed");
//     }
//   });

//   return results;
// }

app.get("/latency-test", async (req, res) => {
  try {
    const start = Date.now();

    const response = await axios.get(
      "https://api.upstox.com/v2/market-quote/quotes",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          instrument_key: "NSE_EQ|INE002A01018",
        },
      },
    );

    const latency = Date.now() - start;

    res.json({
      latencyMs: latency,
      timestamp: new Date(),
    });
  } catch (error) {
    console.log(error.response?.data || error.message);

    res.send("Latency Test Failed");
  }
});

async function runScan() {
  console.log("RUNSCAN CALLED");
  const scanStart = Date.now();

  try {
    let instrumentKeys = [];

    for (const stock of STOCKS) {
      instrumentKeys.push(`NSE_EQ|${stock.isin}`);
      instrumentKeys.push(`BSE_EQ|${stock.isin}`);
    }

    const response = await axios.get(
      "https://api.upstox.com/v2/market-quote/quotes",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          instrument_key: instrumentKeys.join(","),
        },
      },
    );

    const quoteData = response.data.data;

    const results = [];

    for (const stock of STOCKS) {
      const nseKey = `NSE_EQ:${stock.symbol}`;
      const bseKey = `BSE_EQ:${stock.symbol}`;

      const nse = quoteData[nseKey];
      const bse = quoteData[bseKey];
      if (stock.symbol === "SYRMA") {
        saveSyrmaDebug({
          timestamp: new Date().toISOString(),

          nseBuyDepth: nse?.depth?.buy || [],
          nseSellDepth: nse?.depth?.sell || [],

          bseBuyDepth: bse?.depth?.buy || [],
          bseSellDepth: bse?.depth?.sell || [],

          nseBestBid: nse?.depth?.buy?.[0]?.price ?? null,
          nseBestAsk: nse?.depth?.sell?.[0]?.price ?? null,

          bseBestBid: bse?.depth?.buy?.[0]?.price ?? null,
          bseBestAsk: bse?.depth?.sell?.[0]?.price ?? null,
        });
      }

      // if (stock.symbol === "SYRMA") {
      //   console.log("\n================ SYRMA DEBUG ================");

      //   console.log("NSE BUY");
      //   console.table(nse.depth.buy);

      //   console.log("NSE SELL");
      //   console.table(nse.depth.sell);

      //   console.log("BSE BUY");
      //   console.table(bse.depth.buy);

      //   console.log("BSE SELL");
      //   console.table(bse.depth.sell);

      //   console.log("=============================================\n");
      // }

      if (!nse || !bse) {
        results.push({
          stock: stock.symbol,
          shouldTrade: false,
          reason: "Quote Missing",
        });
        continue;
      }

      if (
        !nse.depth.buy.length ||
        !nse.depth.sell.length ||
        !bse.depth.buy.length ||
        !bse.depth.sell.length
      ) {
        results.push({
          stock: stock.symbol,
          shouldTrade: false,
          reason: "Depth Missing",
        });
        continue;
      }

      // if (stock.symbol === "SYRMA") {
      //   console.log("LEVEL1 CHECK", {
      //     nseBuy: nse.depth.buy[0]?.price,
      //     nseSell: nse.depth.sell[0]?.price,
      //     bseBuy: bse.depth.buy[0]?.price,
      //     bseSell: bse.depth.sell[0]?.price,
      //   });
      // }

      const opportunityA = calculateDepthOpportunity(
        JSON.parse(JSON.stringify(nse.depth.sell)),
        JSON.parse(JSON.stringify(bse.depth.buy)),
        TRADE_CAPITAL,
        marginData[stock.symbol]?.effectiveMargin || nse.depth.sell[0].price,
      );

      const opportunityB = calculateDepthOpportunity(
        JSON.parse(JSON.stringify(bse.depth.sell)),
        JSON.parse(JSON.stringify(nse.depth.buy)),
        TRADE_CAPITAL,
        marginData[stock.symbol]?.effectiveMargin || bse.depth.sell[0].price,
      );

      let trade = null;
      let opportunity = null;

      if (
        opportunityA &&
        (!opportunityB || opportunityA.netProfit > opportunityB.netProfit)
      ) {
        trade = {
          buyExchange: "NSE",
          sellExchange: "BSE",
          buyPrice: nse.depth.sell[0].price,
          sellPrice: bse.depth.buy[0].price,
          spread: bse.depth.buy[0].price - nse.depth.sell[0].price,
        };

        opportunity = opportunityA;
      } else if (opportunityB) {
        trade = {
          buyExchange: "BSE",
          sellExchange: "NSE",
          buyPrice: bse.depth.sell[0].price,
          sellPrice: nse.depth.buy[0].price,
          spread: nse.depth.buy[0].price - bse.depth.sell[0].price,
        };

        opportunity = opportunityB;
      }

      if (!trade || !opportunity) {
        results.push({
          stock: stock.symbol,
          shouldTrade: false,
          reason: "No profitable depth opportunity",
        });

        continue;
      }

      const grossProfit = opportunity.grossProfit;

      const estimatedCharges = calculateChargesFromTurnover(
        opportunity.totalBuyValue,
        opportunity.totalSellValue,
      );

      const netProfit = grossProfit - estimatedCharges;

      if (netProfit > 0) {
        saveDebug({
          timestamp: new Date().toISOString(),

          indianTime: new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          }),

          scanTimeMs: Date.now(),

          scanLatencyMs: Date.now() - scanStart,

          stock: stock.symbol,

          score: netProfit * 3,

          survivalFactor: 1,

          capital: TRADE_CAPITAL,

          marginPerShare: marginData[stock.symbol]?.effectiveMargin,

          //capitalEfficiency: opportunity.totalQty / TRADE_CAPITAL,
          capitalEfficiency: opportunity.totalBuyValue / TRADE_CAPITAL,

          buyExchange: trade.buyExchange,

          sellExchange: trade.sellExchange,

          buyPriceLevel1: trade.buyPrice,

          sellPriceLevel1: trade.sellPrice,

          spreadLevel1: trade.spread,

          expectedAverageBuyPrice:
            opportunity.totalBuyValue / opportunity.totalQty,

          expectedAverageSellPrice:
            opportunity.totalSellValue / opportunity.totalQty,

          spreadAverage:
            opportunity.totalSellValue / opportunity.totalQty -
            opportunity.totalBuyValue / opportunity.totalQty,

          qty: opportunity.totalQty,

          levelsUsed: opportunity.levelsUsed,

          calculatedBuyValue: opportunity.totalBuyValue,

          calculatedSellValue: opportunity.totalSellValue,

          turnover: opportunity.turnover,

          grossProfit,

          estimatedCharges,

          netProfit,

          roiPercent:
            opportunity.turnover > 0
              ? (netProfit / opportunity.turnover) * 100
              : 0,

          nseBuyDepth: nse.depth.buy,

          nseSellDepth: nse.depth.sell,

          bseBuyDepth: bse.depth.buy,

          bseSellDepth: bse.depth.sell,
        });
      }
      // if (netProfit >= 0) {
      //   saveDebug({
      //     timestamp: new Date().toISOString(),

      //     stock: stock.symbol,

      //     buyExchange: trade.buyExchange,
      //     sellExchange: trade.sellExchange,

      //     qty: opportunity.totalQty,

      //     averageBuyPrice: opportunity.totalBuyValue / opportunity.totalQty,

      //     averageSellPrice: opportunity.totalSellValue / opportunity.totalQty,

      //     grossProfit,
      //     estimatedCharges,
      //     netProfit,

      //     nseDepth: {
      //       buy: nse.depth.buy.map((x, i) => ({
      //         level: i + 1,
      //         price: x.price,
      //         qty: x.quantity,
      //       })),

      //       sell: nse.depth.sell.map((x, i) => ({
      //         level: i + 1,
      //         price: x.price,
      //         qty: x.quantity,
      //       })),
      //     },

      //     bseDepth: {
      //       buy: bse.depth.buy.map((x, i) => ({
      //         level: i + 1,
      //         price: x.price,
      //         qty: x.quantity,
      //       })),

      //       sell: bse.depth.sell.map((x, i) => ({
      //         level: i + 1,
      //         price: x.price,
      //         qty: x.quantity,
      //       })),
      //     },
      //   });
      // }

      const turnover = opportunity.totalBuyValue + opportunity.totalSellValue;

      const roiPercent = turnover > 0 ? (netProfit / turnover) * 100 : 0;

      const survivalFactor = 1;

      const score = netProfit * (survivalFactor * 3);

      const shouldTrade = netProfit > 0;

      const nseBuyDepth = nse.depth.buy;
      const nseSellDepth = nse.depth.sell;
      const bseBuyDepth = bse.depth.buy;
      const bseSellDepth = bse.depth.sell;

      results.push({
        scanTimeMs: Date.now(),
        marginPerShare: marginData[stock.symbol]?.effectiveMargin,

        capitalLimitedQty: marginData[stock.symbol]?.effectiveMargin
          ? Math.floor(TRADE_CAPITAL / marginData[stock.symbol].effectiveMargin)
          : 0,

        score,

        survivalFactor,

        stock: stock.symbol,

        buyExchange: trade.buyExchange,
        sellExchange: trade.sellExchange,

        buyPrice: trade.buyPrice,
        sellPrice: trade.sellPrice,

        spread: Number(trade.spread.toFixed(2)),
        expectedSpread:
          opportunity.averageSellPrice - opportunity.averageBuyPrice,

        totalQty: opportunity.totalQty,
        levelsUsed: opportunity.levelsUsed,

        tradableQty: opportunity.totalQty,

        grossProfit: Number(grossProfit.toFixed(2)),

        estimatedCharges: Number(estimatedCharges.toFixed(2)),

        netProfit: Number(netProfit.toFixed(2)),

        turnover: Number(turnover.toFixed(2)),

        roiPercent: Number(roiPercent.toFixed(4)),

        averageBuyPrice: opportunity.averageBuyPrice,

        averageSellPrice: opportunity.averageSellPrice,

        charges: opportunity.charges,

        nseBuyDepth,
        nseSellDepth,
        bseBuyDepth,
        bseSellDepth,

        shouldTrade,
      });

      if (netProfit > 0) {
        // console.log(
        //   stock.symbol,
        //   new Date().toLocaleTimeString(),
        //   "Net Profit:",
        //   netProfit.toFixed(2),
        // );
        saveScan({
          timestamp: new Date().toISOString(),
          scanTimeMs: Date.now(),
          scanLatencyMs: Date.now() - scanStart,

          stock: stock.symbol,

          score,

          marginPerShare: marginData[stock.symbol]?.effectiveMargin,

          capital: TRADE_CAPITAL,

          // capitalEfficiency: opportunity.totalQty / TRADE_CAPITAL,
          capitalEfficiency: opportunity.totalBuyValue / TRADE_CAPITAL,

          survivalFactor,

          buyExchange: trade.buyExchange,

          sellExchange: trade.sellExchange,

          spread: trade.spread,

          levelsUsed: opportunity.levelsUsed,

          qty: opportunity.totalQty,

          grossProfit,

          estimatedCharges,

          netProfit,

          roiPercent,
        });
      }

      // if (
      //   netProfit >= 50 &&
      //   opportunity.totalQty >= 20 &&
      //   !paperTradeExists(stock.symbol)
      // ) {
      //   savePaperTrade({
      //     timestamp: new Date().toISOString(),

      //     stock: stock.symbol,

      //     buyExchange: trade.buyExchange,

      //     sellExchange: trade.sellExchange,

      //     buyPrice: trade.buyPrice,

      //     sellPrice: trade.sellPrice,

      //     qty: opportunity.totalQty,

      //     levelsUsed: opportunity.levelsUsed,

      //     expectedProfit: netProfit,

      //     status: "OPEN",
      //   });
      // }
    }

    const latency = Date.now() - scanStart;

    results.forEach((r) => {
      r.latencyMs = latency;
    });

    results.sort((a, b) => (b.score || -999999) - (a.score || -999999));

    scanHistory.push({
      time: new Date(),
      count: results.length,
      latency,
    });

    console.log("SCAN LATENCY:", latency, "ms");

    const opportunities = results.filter((x) => x.shouldTrade);
    const top10 = results
      .filter((x) => x.netProfit)
      .sort((a, b) => b.netProfit - a.netProfit)
      .slice(0, 10);

    // console.table(
    //   top10.map((x) => ({
    //     stock: x.stock,
    //     netProfit: x.netProfit,
    //     qty: x.totalQty,
    //     buy: x.buyExchange,
    //     sell: x.sellExchange,
    //   })),
    // );
    //console.log("SCAN LOOP", botState, tradeInProgress, Date.now());
    if (!tradeInProgress && botState === "SCANNING") {
      const best = getBestOpportunity(results);

      if (best) {
        // Reserve trade immediately
        tradeInProgress = true;
        botState = "TRADING";

        executeArbitrageTrade(best).catch(console.log);
      }
    }

    console.log("TOTAL STOCKS:", results.length);

    console.log("OPPORTUNITIES:", opportunities.length);

    return results;
  } catch (error) {
    console.log(error.response?.data || error.message);

    return [];
  }
}

app.get("/scan", async (req, res) => {
  const results = await runScan();
  res.json(results);
});

app.get("/start-scan", (req, res) => {
  if (scannerRunning) {
    return res.send("Scanner Already Running");
  }

  scannerRunning = true;

  // scannerInterval = setInterval(async () => {
  //   if (scanInProgress) {
  //     return;
  //   }

  //   scanInProgress = true;

  //   try {
  //     const results = await runScan();
  //   } finally {
  //     scanInProgress = false;
  //   }

  //   try {
  //     const results = await runScan();

  //     const opportunities = results.filter((x) => x.shouldTrade);

  //     if (opportunities.length > 0) {
  //       console.log("OPPORTUNITY FOUND");

  //       console.table(opportunities);
  //     }
  //   } catch (error) {
  //     console.log("SCAN ERROR:", error.message);
  //   }
  // }, 1000);

  scannerInterval = setInterval(async () => {
    if (scanInProgress) {
      return;
    }

    scanInProgress = true;

    try {
      const results = await runScan();

      const opportunities = results.filter((x) => x.shouldTrade);

      if (opportunities.length > 0) {
        console.log("OPPORTUNITY FOUND");

        console.table(opportunities);
      }
    } catch (error) {
      console.log("SCAN ERROR:", error.message);
    } finally {
      scanInProgress = false;
    }
  }, 1000);

  res.send("Scanner Started");
});

app.get("/stop-scan", (req, res) => {
  scannerRunning = false;

  botState = "STOPPED";

  tradeInProgress = false;

  clearInterval(scannerInterval);

  scannerInterval = null;

  res.send("Scanner Stopped");
});

// setInterval(async () => {
//   if (!autoScan) {
//     return;
//   }

//   try {
//     await scanMarket();

//     console.log("AUTO SCAN:", new Date().toLocaleTimeString());
//   } catch (error) {
//     console.log(error.message);
//   }
// }, 1000);
app.get("/status", (req, res) => {
  res.json({
    scannerRunning,
    capital: TRADE_CAPITAL,
    stocks: STOCKS.length,
  });
});

app.get("/capital", (req, res) => {
  res.json({
    capital: TRADE_CAPITAL,
  });
});

app.post("/set-capital", express.json(), (req, res) => {
  const { capital } = req.body;

  TRADE_CAPITAL = Number(capital);

  res.json({
    success: true,
    capital: TRADE_CAPITAL,
  });
});

app.get("/history", (req, res) => {
  res.json(scanHistory);
});

app.get("/api/orders", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.upstox.com/v2/order/retrieve-all",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    fs.writeFileSync(
      "upstox_orders.json",
      JSON.stringify(response.data, null, 2),
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.response?.data || err.message);
    res.status(500).json(err.response?.data || err.message);
  }
});

app.get("/api/positions", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.upstox.com/v2/portfolio/short-term-positions",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    fs.writeFileSync(
      "upstox_positions.json",
      JSON.stringify(response.data, null, 2),
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.response?.data || err.message);
    res.status(500).json(err.response?.data || err.message);
  }
});

app.get("/api/holdings", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.upstox.com/v2/portfolio/long-term-holdings",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    fs.writeFileSync(
      "upstox_holdings.json",
      JSON.stringify(response.data, null, 2),
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.response?.data || err.message);
    res.status(500).json(err.response?.data || err.message);
  }
});

app.get("/api/order/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.upstox.com/v2/order/details?order_id=${req.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.response?.data || err.message);
    res.status(500).json(err.response?.data || err.message);
  }
});

app.get("/download-all-orders", async (req, res) => {
  try {
    const allOrders = await axios.get(
      "https://api.upstox.com/v2/order/retrieve-all",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const result = [];

    for (const order of allOrders.data.data) {
      try {
        const details = await axios.get(
          `https://api.upstox.com/v2/order/details?order_id=${order.order_id}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        result.push(details.data);
      } catch (e) {
        console.log(order.order_id);
      }
    }

    fs.writeFileSync("allOrderDetails.json", JSON.stringify(result, null, 2));

    res.send("Downloaded");
  } catch (err) {
    console.log(err.response?.data || err.message);
  }
});

//Real trade

function saveRealTrade(record) {
  let trades = [];

  try {
    trades = JSON.parse(fs.readFileSync("trade.json", "utf8"));
  } catch {}

  trades.push(record);

  fs.writeFileSync("trade.json", JSON.stringify(trades, null, 2));
}

function getBestOpportunity(results) {
  const opportunities = results.filter(
    (x) => x.netProfit > 100 && x.totalQty >= 20,
  );

  if (opportunities.length === 0) {
    return null;
  }

  opportunities.sort((a, b) => b.netProfit - a.netProfit);

  return opportunities[0];
}

async function waitForOrderCompletion(orderId) {
  while (true) {
    const details = await getOrderDetails(orderId);

    const status = details.data.status;

    if (status === "complete" || status === "COMPLETE") {
      return details;
    }

    if (status === "rejected" || status === "REJECTED") {
      throw new Error(`Order rejected ${orderId}`);
    }

    await new Promise((r) => setTimeout(r, 200));
  }
}

async function executeArbitrageTrade(opportunity) {
  console.log(opportunity);
  console.log("EXECUTE FUNCTION ENTERED");
  // if (tradeInProgress) return;
  console.log("STEP 1");

  console.log({
    stock: opportunity.stock,
    qty: opportunity.totalQty,
    expectedBuy: opportunity.averageBuyPrice,
    expectedSell: opportunity.averageSellPrice,
    expectedProfit: opportunity.netProfit,
  });
  // if (tradeInProgress) return;

  const tradeStart = Date.now();

  try {
    console.log("STARTING TRADE", opportunity.stock);
    console.log("STEP 2 - STARTING TRADE");

    // BUY + SELL CODE HERE
    console.log("BUYING");

    //

    console.log("STEP 3 - Creating BUY promise");

    const buyPromise = placeRealOrder({
      symbol: opportunity.stock,
      qty: opportunity.totalQty,
      exchange: opportunity.buyExchange,
      action: "BUY",
    });

    console.log("STEP 4 - Creating SELL promise");

    const sellPromise = placeRealOrder({
      symbol: opportunity.stock,
      qty: opportunity.totalQty,
      exchange: opportunity.sellExchange,
      action: "SELL",
    });

    // placeRealOrder({
    //   symbol: opportunity.stock,
    //   qty: opportunity.totalQty,
    //   exchange: opportunity.sellExchange, // swapped
    //   action: "BUY",
    // });

    // placeRealOrder({
    //   symbol: opportunity.stock,
    //   qty: opportunity.totalQty,
    //   exchange: opportunity.buyExchange, // swapped
    //   action: "SELL",
    // });

    console.log("STEP 5 - Waiting for Promise.all");

    const [buyOrderId, sellOrderId] = await Promise.all([
      buyPromise,
      sellPromise,
    ]);

    console.log("STEP 6 - Promise.all finished");

    console.log({
      buyOrderId,
      sellOrderId,
    });

    console.log("STEP 7 - Waiting for order completion");

    const [buyDetails, sellDetails] = await Promise.all([
      waitForOrderCompletion(buyOrderId),
      waitForOrderCompletion(sellOrderId),
    ]);

    console.log("STEP 8 - Both orders completed");

    // async function waitForOrderCompletion(orderId) {
    //   while (true) {
    //     const details = await getOrderDetails(orderId);

    //     const status = details.data.status;

    //     if (status === "complete" || status === "COMPLETE") {
    //       return details;
    //     }

    //     if (status === "rejected" || status === "REJECTED") {
    //       throw new Error(`Order rejected ${orderId}`);
    //     }

    //     await new Promise((r) => setTimeout(r, 200));
    //   }
    // }

    console.log("SELL DONE", sellOrderId);

    completedTrades++;

    saveRealTrade({
      timestamp: new Date().toISOString(),

      stock: opportunity.stock,

      buyExchange: opportunity.buyExchange,
      sellExchange: opportunity.sellExchange,

      // expectedBuyPrice: opportunity.buyPrice,
      // expectedSellPrice: opportunity.sellPrice,
      // expectedAverageBuyPrice: opportunity.turnover,

      expectedAverageBuyPrice: opportunity.averageBuyPrice,

      expectedAverageSellPrice: opportunity.averageSellPrice,

      expectedSpread:
        opportunity.averageSellPrice - opportunity.averageBuyPrice,

      nseBuyDepth: opportunity.nseBuyDepth,
      nseSellDepth: opportunity.nseSellDepth,
      bseBuyDepth: opportunity.bseBuyDepth,
      bseSellDepth: opportunity.bseSellDepth,

      expectedProfit: opportunity.netProfit,

      qty: opportunity.totalQty,

      buyOrderId,
      sellOrderId,

      buyFillPrice: buyDetails.data.average_price,

      sellFillPrice: sellDetails.data.average_price,

      buyOrderDetails: buyDetails.data,
      sellOrderDetails: sellDetails.data,

      buyRawResponse: buyDetails,
      sellRawResponse: sellDetails,

      actualSpread:
        sellDetails.data.average_price - buyDetails.data.average_price,

      actualProfit:
        (sellDetails.data.average_price - buyDetails.data.average_price) *
        opportunity.totalQty,

      buyOrderTime: buyDetails.data.order_timestamp,

      sellOrderTime: sellDetails.data.order_timestamp,

      buyExchangeTime: buyDetails.data.exchange_timestamp,

      sellExchangeTime: sellDetails.data.exchange_timestamp,

      expectedQty: opportunity.totalQty,

      expectedLevelsUsed: opportunity.levelsUsed,

      expectedGrossProfit: opportunity.grossProfit,

      //expectedCharges: opportunity.estimatedCharges,
      expectedCharges: opportunity.charges,

      expectedBuyExchange: opportunity.buyExchange,

      expectedSellExchange: opportunity.sellExchange,
    });

    if (maxTrades !== -1 && completedTrades >= maxTrades) {
      botState = "STOPPED";

      clearInterval(scannerInterval);

      scannerRunning = false;
    }
  } catch (error) {
    console.log("STATUS =", error.response?.status);

    console.log(
      "UPSTOX ERROR =",
      JSON.stringify(error.response?.data, null, 2),
    );

    console.log(error);

    botState = "STOPPED";
  } finally {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    tradeInProgress = false;

    if (botState !== "STOPPED") {
      botState = "SCANNING";
    }
  }
}
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
