# Servidor local de Biblioteca autodidacta (no necesita instalar nada).
# Sirve esta carpeta en http://localhost:8080 para probar la app igual que en GitHub Pages.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$puerto = 8080
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json'; '.webp'='image/webp'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml';
  '.mp3'='audio/mpeg'; '.flac'='audio/flac'; '.md'='text/markdown; charset=utf-8'; '.ico'='image/x-icon' }
$http = New-Object System.Net.HttpListener
while ($true) {
  try { $http.Prefixes.Clear(); $http.Prefixes.Add("http://localhost:$puerto/"); $http.Start(); break }
  catch { $puerto++; $http = New-Object System.Net.HttpListener; if ($puerto -gt 8099) { throw } }
}
$url = "http://localhost:$puerto/"
Write-Host ""
Write-Host "  Biblioteca autodidacta en $url" -ForegroundColor Green
Write-Host "  Deja esta ventana abierta mientras pruebas. Ciérrala para apagar el servidor."
Write-Host ""
Start-Process $url
while ($http.IsListening) {
  $ctx = $http.GetContext(); $res = $ctx.Response
  try {
    $ruta = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($ruta -eq '') { $ruta = 'index.html' }
    $archivo = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
    if ($archivo.StartsWith($raiz) -and (Test-Path $archivo -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($archivo)
      $ext = [IO.Path]::GetExtension($archivo).ToLower()
      $res.ContentType = if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $res.StatusCode = 404 }
  } catch { $res.StatusCode = 500 }
  finally { $res.Close() }
}
