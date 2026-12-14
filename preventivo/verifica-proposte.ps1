# Opens the proposals template in Word: pages, controls, shared fields, test PDF and fonts
$ErrorActionPreference = 'Stop'
$template = Join-Path $PSScriptRoot 'Proposte-design.dotx'
$outDir = Join-Path $PSScriptRoot 'out'
$pdf = [string](Join-Path $outDir 'proposte-prova.pdf')
if (-not (Test-Path $template)) { Write-Host "Manca ${template}: esegui prima npm run genera:proposte"; exit 1 }
New-Item -ItemType Directory -Force $outDir | Out-Null

$word = $null; $doc = $null; $code = 0
try {
	$word = New-Object -ComObject Word.Application
	$word.Visible = $false
	$word.DisplayAlerts = 0
	$doc = $word.Documents.Add($template)
	$doc.Repaginate()
	$pagine = $doc.ComputeStatistics(2)
	Write-Host "Pagine: $pagine"
	if ($pagine -ne 11) { Write-Host 'Attese 11 pagine'; $code = 1 }

	$cc = @($doc.ContentControls)
	$foto = @($cc | Where-Object { $_.Type -eq 2 }).Count
	Write-Host "Controlli: $($cc.Count), immagini: $foto"
	if ($foto -ne 33) { Write-Host 'Attesi 33 riquadri immagine'; $code = 1 }
	$segnaposto = @($cc | Where-Object { $_.Type -eq 1 -and -not $_.ShowingPlaceholderText }).Count
	if ($segnaposto -gt 0) { Write-Host "$segnaposto campi di testo non mostrano il segnaposto"; $code = 1 }

	# SaveAs2 to PDF; ExportAsFixedFormat hangs on this machine
	$doc.SaveAs2([ref]$pdf, [ref]17)
	$bytes = [System.IO.File]::ReadAllBytes($pdf)
	$text = [System.Text.Encoding]::GetEncoding(28591).GetString($bytes)
	$fonts = [regex]::Matches($text, '/BaseFont\s*/([^\s/\]>]+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
	Write-Host ("Font: " + ($fonts -join ', '))
	if (-not ($fonts -match 'Bricolage')) { Write-Host 'Manca Bricolage Grotesque nel PDF'; $code = 1 }
	if (-not ($fonts -match 'Instrument')) { Write-Host 'Manca Instrument Sans nel PDF'; $code = 1 }

	# A shared field typed once must appear in every copy (after the PDF, not saved)
	$copie = @($doc.SelectContentControlsByTag('p2_nome'))
	$copie[0].Range.Text = 'Prova condivisa'
	$uguali = @($doc.SelectContentControlsByTag('p2_nome') | Where-Object { $_.Range.Text -eq 'Prova condivisa' }).Count
	Write-Host "Nome proposta 2: $uguali copie aggiornate su $($copie.Count)"
	if ($uguali -ne $copie.Count -or $copie.Count -lt 4) { $code = 1 }
	Write-Host "PDF: $pdf"
}
finally {
	if ($doc) { $doc.Close(0); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($doc) }
	if ($word) { $word.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($word) }
	[GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
exit $code
