# Cloud Idle Guardian

Cloud Idle Guardian is a full-stack React and Node.js platform for monitoring cloud infrastructure, identifying idle resources, and producing human-approved optimization recommendations.

## Run locally

Requirements: Node.js 20+, npm, and Python 3.10+.

```powershell
npm install
Copy-Item .env.example .env
npm start
```

Open `http://localhost:5173`. The Express and Socket.IO API runs at `http://localhost:3001`.

Demo mode contains five clearly labeled simulated servers and updates readings every three seconds. Real agent data is never mixed into demo server entries.

## Monitoring agent

```powershell
cd monitoring-agent
py -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
Copy-Item config.example.json config.json
py agent.py
```

Register a server from the **Add Server** page first, then set `server_id` and `agent_token` in `config.json`.

## Security note

Local demo authentication and credentials are for development only. Production deployments require HTTPS, durable database storage, secure secret management, role enforcement, and infrastructure-specific migration integrations.
