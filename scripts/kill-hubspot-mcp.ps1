$processes = Get-CimInstance Win32_Process -Filter "name = 'node.exe'"
foreach ($p in $processes) {
    if ($p.CommandLine -like "*server-hubspot*") {
        Write-Output "Killing PID: $($p.ProcessId)"
        Stop-Process -Id $p.ProcessId -Force
    }
}
