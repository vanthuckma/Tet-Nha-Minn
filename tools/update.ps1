# Tết Nhà Minn · Xuân Sum Vầy — cập nhật app lên GitHub
# Dùng: update.bat            (tăng bản vá, ví dụ 2.0.0 -> 2.0.1)
#       update.bat minor      (2.0.1 -> 2.1.0)
#       update.bat major      (2.1.0 -> 3.0.0)
#       update.bat check      (chỉ quét thư mục videos và chạy kiểm thử, không đẩy lên)
param([string]$Mode = 'patch')
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
try { [Console]::InputEncoding = [Text.Encoding]::UTF8 } catch {}
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
$Utf8 = New-Object System.Text.UTF8Encoding($false)

function Say($text, $color = 'Gray') { Write-Host $text -ForegroundColor $color }
function Fail($text) { Say ""; Say "✗ $text" 'Red'; exit 1 }

Say "=== Tết Nhà Minn · Xuân Sum Vầy — cập nhật ===" 'Yellow'

# 1. Quét thư mục videos -> videos/videos.json
$VideoDir = Join-Path $Root 'videos'
if (-not (Test-Path $VideoDir)) { New-Item -ItemType Directory $VideoDir | Out-Null }
$exts = '.mp4', '.m4v', '.mov', '.webm', '.mp3', '.m4a', '.aac', '.wav', '.ogg', '.flac'
$files = Get-ChildItem $VideoDir -File | Where-Object { $exts -contains $_.Extension.ToLower() -and -not $_.Name.StartsWith('.') } | Sort-Object Name
$tooBig = $files | Where-Object { $_.Length -gt 100MB }
if ($tooBig) {
    Fail ("Các tệp sau lớn hơn 100 MB, GitHub không nhận. Hãy nén nhỏ lại (ví dụ HandBrake, 720p) rồi chạy lại:`n  " + (($tooBig | ForEach-Object { "$($_.Name) ($([math]::Round($_.Length/1MB)) MB)" }) -join "`n  "))
}
$total = ($files | Measure-Object Length -Sum).Sum
if ($total -gt 900MB) { Fail "Tổng dung lượng thư mục videos là $([math]::Round($total/1MB)) MB, vượt giới hạn ~1 GB của GitHub Pages. Hãy bớt hoặc nén video." }
$items = @($files | ForEach-Object {
    $title = [IO.Path]::GetFileNameWithoutExtension($_.Name) -replace '[-_]+', ' '
    [ordered]@{ file = $_.Name; title = $title.Trim(); size = $_.Length }
})
$json = [ordered]@{ items = $items } | ConvertTo-Json -Depth 4
if ($items.Count -eq 0) { $json = '{"items":[]}' }
[IO.File]::WriteAllText((Join-Path $VideoDir 'videos.json'), $json, $Utf8)
Say "✓ Thư mục videos: $($items.Count) tệp, $([math]::Round($total/1MB,1)) MB" 'Green'
foreach ($f in $files) { if ($f.Length -gt 50MB) { Say "  ! $($f.Name) lớn hơn 50 MB: vẫn được, nhưng tải chậm trên điện thoại." 'DarkYellow' } }

# 2. Kiểm thử
$node = Get-Command node -ErrorAction SilentlyContinue
function Run-Tests {
    if (-not $node) { Say "! Không thấy Node.js, bỏ qua kiểm thử (cài Node từ nodejs.org để kiểm tra tự động)." 'DarkYellow'; return $true }
    & node tests/run.cjs | Out-Host
    return ($LASTEXITCODE -eq 0)
}
if ($Mode -eq 'check') {
    if (Run-Tests) { Say "✓ Kiểm tra xong, chưa đẩy lên GitHub." 'Green'; exit 0 } else { Fail "Kiểm thử chưa đạt." }
}

# 3. Có thay đổi không?
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Fail "Chưa cài Git (https://git-scm.com)." }
# Git cần tên/email người commit. Máy chưa cài thì đặt riêng cho thư mục app này (không ảnh hưởng dự án khác).
if (-not (git config user.name)) { git config user.name 'vanthuckma' | Out-Null }
if (-not (git config user.email)) { git config user.email 'vanthuckma@users.noreply.github.com' | Out-Null }
# Lần chạy trước bị dừng giữa chừng (rebase/merge còn dở) thì báo rõ thay vì commit lỗi.
if ((Test-Path '.git/rebase-merge') -or (Test-Path '.git/rebase-apply') -or (Test-Path '.git/MERGE_HEAD')) { Fail "Git đang dở một lần lấy bản mới trước đó. Chạy 'git rebase --abort' (hoặc nhờ Claude) rồi chạy lại update.bat." }
$changes = git status --porcelain
if (-not $changes) { Say "Không có gì mới để cập nhật. App trên GitHub đã là bản mới nhất." 'Green'; exit 0 }
Say "Các thay đổi:" 'Cyan'
git status --short | ForEach-Object { Say "  $_" }

# 4. Tăng phiên bản trong release.js
$releasePath = Join-Path $Root 'release.js'
$release = [IO.File]::ReadAllText($releasePath)
if ($release -notmatch "VERSION='(\d+)\.(\d+)\.(\d+)'") { Fail "Không đọc được VERSION trong release.js" }
$maj = [int]$Matches[1]; $min = [int]$Matches[2]; $pat = [int]$Matches[3]
$old = "$maj.$min.$pat"
switch ($Mode.ToLower()) { 'major' { $maj++; $min = 0; $pat = 0 } 'minor' { $min++; $pat = 0 } default { $pat++ } }
$new = "$maj.$min.$pat"
[IO.File]::WriteAllText($releasePath, $release.Replace("VERSION='$old'", "VERSION='$new'"), $Utf8)
Say "✓ Phiên bản $old -> $new" 'Green'

if (-not (Run-Tests)) {
    [IO.File]::WriteAllText($releasePath, $release, $Utf8)
    Fail "Kiểm thử chưa đạt, đã trả phiên bản về $old. Chưa có gì được đẩy lên."
}

# 5. Ghi chú thay đổi
$note = Read-Host "Ghi chú cho bản $new (Enter để bỏ qua)"
if (-not $note) {
    $vids = @(git status --porcelain -- videos | Where-Object { $_ -notmatch 'videos.json' }).Count
    $note = if ($vids) { "Cập nhật $vids tệp trong thư mục videos." } else { "Cập nhật nội dung." }
}
$logPath = Join-Path $Root 'CHANGELOG.md'
$log = [IO.File]::ReadAllText($logPath)
$logBefore = $log
$entry = "## $new — $((Get-Date).ToString('dd/MM/yyyy'))`n- $note`n"
$log = $log -replace '^# Nhật ký phiên bản\r?\n', ("# Nhật ký phiên bản`n" + $entry)
[IO.File]::WriteAllText($logPath, $log, $Utf8)

# 6. Commit và đẩy lên GitHub
git add -A
git commit -q -m "v${new}: $note"
if ($LASTEXITCODE -ne 0) {
    # Trả lại phiên bản và nhật ký để lần chạy sau không bị nhảy số.
    [IO.File]::WriteAllText($releasePath, $release, $Utf8)
    [IO.File]::WriteAllText($logPath, $logBefore, $Utf8)
    git reset -q
    Fail "Commit không thành công (xem dòng lỗi của Git ở trên). Đã trả phiên bản về $old."
}
git pull --rebase -q origin main
if ($LASTEXITCODE -ne 0) { Fail "Không lấy được bản mới từ GitHub (có thể bị trùng sửa). Mở Git để xử lý rồi chạy lại." }
$ok = $false
for ($i = 1; $i -le 4 -and -not $ok; $i++) {
    git push -q origin main
    if ($LASTEXITCODE -eq 0) { $ok = $true } else { Say "Đẩy lên lỗi, thử lại lần $($i+1)..." 'DarkYellow'; Start-Sleep -Seconds ([math]::Pow(2, $i)) }
}
if (-not $ok) { Fail "Chưa đẩy lên GitHub được. Kiểm tra mạng / đăng nhập GitHub rồi chạy lại update.bat." }
Say ""
Say "✓ Đã cập nhật v$new lên GitHub." 'Green'
Say "  Khoảng 1-2 phút nữa app tại https://vanthuckma.github.io/Tet-Nha-Minn/ sẽ có bản mới." 'Green'
Say "  Trên điện thoại: mở app khi có mạng, bấm nút Cập nhật khi app báo." 'Green'
