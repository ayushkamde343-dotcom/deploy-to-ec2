document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const statusBadge = document.getElementById('container-status-badge');
  const statusText = document.getElementById('status-text');
  const hostIdEl = document.getElementById('host-id');
  const envTagEl = document.getElementById('env-tag');

  const memUsageText = document.getElementById('mem-usage-text');
  const memTotalText = document.getElementById('mem-total-text');
  const memProgressBar = document.getElementById('mem-progress-bar');
  const memPercentBadge = document.getElementById('mem-percent-badge');

  const cpuCountText = document.getElementById('cpu-count-text');
  const cpuModelText = document.getElementById('cpu-model-text');

  const processUptimeText = document.getElementById('process-uptime-text');
  const systemUptimeText = document.getElementById('system-uptime-text');

  const platformText = document.getElementById('platform-text');
  const serverTimeText = document.getElementById('server-time-text');

  const btnRefresh = document.getElementById('btn-refresh');
  const btnTestHealth = document.getElementById('btn-test-health');
  const btnTestStatus = document.getElementById('btn-test-status');
  const btnTestEcho = document.getElementById('btn-test-echo');

  const responseStatus = document.getElementById('response-status');
  const responseOutput = document.getElementById('response-output');

  // Format seconds to human readable duration
  function formatDuration(seconds) {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    const parts = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    return parts.join(' ');
  }

  // Fetch status metrics
  async function fetchStatus() {
    try {
      const res = await fetch('/api/status');
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

      const data = await res.json();

      // Update Header & Hero
      statusBadge.classList.remove('error');
      statusText.textContent = 'CONTAINER ACTIVE';
      hostIdEl.textContent = data.hostname || 'ec2-instance';
      envTagEl.textContent = data.environment || 'production';

      // Update Memory
      memUsageText.textContent = `${data.memory.usedMB} MB`;
      memTotalText.textContent = `of ${data.memory.totalMB} MB total`;
      memProgressBar.style.width = `${data.memory.usagePercentage}%`;
      memPercentBadge.textContent = `${data.memory.usagePercentage}%`;

      // Update CPU
      cpuCountText.textContent = `${data.cpus} Core${data.cpus > 1 ? 's' : ''}`;
      cpuModelText.textContent = data.cpuModel || 'Standard x86/ARM CPU';

      // Update Uptime
      processUptimeText.textContent = formatDuration(data.processUptime);
      systemUptimeText.textContent = `System Uptime: ${formatDuration(data.uptime)}`;

      // Update Platform
      platformText.textContent = data.platform;
      const dateObj = new Date(data.serverTime);
      serverTimeText.textContent = dateObj.toLocaleTimeString();

    } catch (err) {
      console.error('Failed to fetch status:', err);
      statusBadge.classList.add('error');
      statusText.textContent = 'DISCONNECTED';
    }
  }

  // API Verification Button Handlers
  async function runApiTest(endpoint, method = 'GET', body = null) {
    responseStatus.textContent = 'SENDING...';
    responseOutput.textContent = `Executing ${method} ${endpoint}...`;

    try {
      const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };
      if (body) options.body = JSON.stringify(body);

      const startTime = performance.now();
      const res = await fetch(endpoint, options);
      const latency = Math.round(performance.now() - startTime);

      const data = await res.json();
      responseStatus.textContent = `${res.status} ${res.statusText} (${latency}ms)`;
      responseOutput.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      responseStatus.textContent = 'ERROR';
      responseOutput.textContent = `Request failed: ${err.message}`;
    }
  }

  // Event Listeners
  btnRefresh.addEventListener('click', () => {
    fetchStatus();
  });

  btnTestHealth.addEventListener('click', () => {
    runApiTest('/api/health');
  });

  btnTestStatus.addEventListener('click', () => {
    runApiTest('/api/status');
  });

  btnTestEcho.addEventListener('click', () => {
    runApiTest('/api/echo', 'POST', {
      message: 'Hello AWS EC2 Docker Deployment!',
      timestamp: Date.now(),
      clientInfo: 'Browser Demo Console'
    });
  });

  // Initial Load & Interval
  fetchStatus();
  setInterval(fetchStatus, 3000);
});
