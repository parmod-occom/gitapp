# Team Board – LAN demo

A React (Vite) frontend and an Express API. Both are reachable from other devices on the LAN/VPN through **10.10.12.165**.

| Part     | URL                          | Binds to              |
|----------|------------------------------|-----------------------|
| Frontend | http://10.10.12.165:5173     | 10.10.12.165:5173     |
| API      | http://10.10.12.165:3001/api | 0.0.0.0:3001          |

The settings are in `.env`: `VITE_API_URL`, `HOST`, `PORT` and `CORS_ORIGIN`. If you change `VITE_API_URL`, rebuild the frontend.

## Run

```powershell
npm install
npm run demo   # builds, then serves the built frontend and the API together (use this for the demo)
npm run dev    # dev mode with hot reload: API + Vite dev server
```

## Deploy (single server)

`npm run build` creates `dist/`, and `npm start` serves that build and the API together on port 3001. To deploy the package in `release/team-board.zip`:

```powershell
# unzip it on the target machine, then:
npm ci --omit=dev
npm start        # http://<host>:3001
```

On a different machine, set `VITE_API_URL` and `CORS_ORIGIN` in `.env` to that machine's address and rebuild first.

## Firewall (Administrator PowerShell, run once)

```powershell
New-NetFirewallRule -DisplayName "LAN Demo UI (5173)"  -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "LAN Demo API (3001)" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow -Profile Any
```

To remove the rules afterwards:
`Remove-NetFirewallRule -DisplayName "LAN Demo UI (5173)","LAN Demo API (3001)"`
