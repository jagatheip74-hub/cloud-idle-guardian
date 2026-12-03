import json
import time
import psutil
import requests
from pathlib import Path

CONFIG = Path(__file__).with_name('config.json')

if not CONFIG.exists():
    print('Missing config.json. Copy config.example.json and enter server_id, agent token, and API URL.')
    raise SystemExit(1)

with CONFIG.open() as f:
    config = json.load(f)

interval = int(config.get('interval_seconds', 5))
url = f"{config['api_url'].rstrip('/')}/api/servers/{config['server_id']}/metrics"

while True:
    disk = psutil.disk_usage('/')
    net = psutil.net_io_counters()
    payload = {
        'cpu': round(psutil.cpu_percent(interval=1), 1),
        'ram': round(psutil.virtual_memory().percent, 1),
        'storage': round(disk.percent, 1),
        'networkUp': round(net.bytes_sent / 1024 / 1024, 2),
        'networkDown': round(net.bytes_recv / 1024 / 1024, 2),
        'uptime': f"{int(time.time() - psutil.boot_time()) // 86400}d",
        'processes': len(psutil.pids())
    }
    try:
        response = requests.post(url, json=payload, headers={'X-Agent-Token': config['agent_token']}, timeout=10)
        print(f"{time.strftime('%H:%M:%S')} sent metrics: HTTP {response.status_code}")
    except requests.RequestException as exc:
        print(f"{time.strftime('%H:%M:%S')} agent connection failed: {exc}")
    time.sleep(interval)
