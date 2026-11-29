const { execSync } = require('child_process');
try {
  const output = execSync('wmic process where "name=\'node.exe\'" get ProcessId,CommandLine', { encoding: 'utf8' });
  const lines = output.split('\n');
  let killed = 0;
  for (const line of lines) {
    if (line.includes('server-hubspot')) {
      const match = line.trim().match(/(\d+)$/);
      if (match) {
        console.log('Killing old HubSpot MCP PID:', match[1]);
        process.kill(parseInt(match[1]), 'SIGKILL');
        killed++;
      }
    }
  }
  if (killed === 0) console.log('No active server-hubspot process running.');
} catch (e) {
  console.log('Check completed:', e.message);
}
