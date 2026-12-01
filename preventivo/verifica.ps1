# Opens the template in Word, counts pages, exports a test PDF and lists its fonts
param([int]$VociExtra = 0)

$ErrorActionPreference = 'Stop'
$template = Join-Path $PSScriptRoot 'Preventivo-sito-web.dotx'
$outDir = Join-Path $PSScriptRoot 'out'
$pdf = [string](Join-Path $outDir 'preventivo-prova.pdf')
if (-not (Test-Path $template)) { Write-Host "Manca ${template}: esegui prima npm run genera"; exit 1 }
New-Item -ItemType Directory -Force $outDir | Out-Null

$word = $null; $doc = $null; $code = 0
try {
	$word = New-Object -ComObject Word.Application
	$word.Visible = $false
	$word.DisplayAlerts = 0
	$doc = $word.Documents.Add($template)
	if ($VociExtra -gt 0) {
		# Price table: first table with more than one column after the band
		$prezzi = $null
		foreach ($t in $doc.Tables) { if ($t.Columns.Count -eq 2 -and $t.Rows.Count -ge 5) { $prezzi = $t; break } }
		for ($i = 1; $i -le $VociExtra; $i++) { $prezzi.Rows.Add($prezzi.Rows.Item(1)) | Out-Null }
	}
	$doc.Repaginate()
	$pagine = $doc.ComputeStatistics(2)
	Write-Host "Pagine: $pagine"
	# SaveAs2 to PDF; ExportAsFixedFormat hangs on this machine
	$doc.SaveAs2([ref]$pdf, [ref]17)
	$bytes = [System.IO.File]::ReadAllBytes($pdf)
	$text = [System.Text.Encoding]::GetEncoding(28591).GetString($bytes)
	$fonts = [regex]::Matches($text, '/BaseFont\s*/([^\s/\]>]+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
	Write-Host ("Font: " + ($fonts -join ', '))
	if ($pagine -ne 1) { $code = 1 }
	if (-not ($fonts -match 'Bricolage')) { Write-Host 'Manca Bricolage Grotesque nel PDF'; $code = 1 }
	if (-not ($fonts -match 'Instrument')) { Write-Host 'Manca Instrument Sans nel PDF'; $code = 1 }
	Write-Host "PDF: $pdf"
}
finally {
	if ($doc) { $doc.Close(0); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($doc) }
	if ($word) { $word.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($word) }
	[GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
exit $code
