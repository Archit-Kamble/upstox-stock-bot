# Upstox Stock Bot (Node.js)

A personal learning project: a Node.js + Express trading assistant built on the **Upstox v2 REST APIs**.
It logs in with OAuth 2.0, scans about 500 NSE/BSE stocks for quotes and margin requirements,
and runs a **paper-trading** mode with configurable capital. Real order placement exists but was only tried in small tests.

Built with AI coding assistance under my direction: I set the requirements, ran it against the live API and debugged the results.

## Features
- **OAuth 2.0 login** with Upstox (`/login` → `/callback`), access token kept in memory
- **Market data:** live quotes for NSE_EQ and BSE_EQ instruments, comparing both exchanges for the same ISIN
- **Scanner:** start/stop a scan over about 500 stocks; results saved to local JSON
- **Margin checks** before an order, using the Upstox charges/margin API
- **Paper trading** with configurable capital (`/capital`, `/set-capital`) and trade history
- **Orders:** place, check status (`/order/:id`) and list orders, positions and holdings
- **Latency log** for buy/sell request round-trips
- Simple HTML dashboard with buttons for the main actions

## Tech
Node.js, Express.js, Axios, REST APIs, OAuth 2.0, JSON file storage, HTML/JavaScript

## Run locally
```bash
npm install
cp .env.example .env    # fill in your Upstox app key, secret and redirect URI
npm start               # http://localhost:5000
```
Open `http://localhost:5000/login` to sign in with Upstox.

Runtime data files (scans, paper trades, orders) are written next to `server.js` and are git-ignored.

## Disclaimer
This is an educational project, not investment advice. Use paper trading. Real orders cost real money.
