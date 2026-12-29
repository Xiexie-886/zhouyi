Add-Type -AssemblyName System.Drawing

function New-RoundedRectPath {
  param(
    [float]$X, [float]$Y, [float]$W, [float]$H, [float]$R
  )
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $R * 2
  $path.AddArc($X, $Y, $d, $d, 180, 90)
  $path.AddArc($X + $W - $d, $Y, $d, $d, 270, 90)
  $path.AddArc($X + $W - $d, $Y + $H - $d, $d, $d, 0, 90)
  $path.AddArc($X, $Y + $H - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-ZhouYiIcon {
  param(
    [int]$Size,
    [string]$OutPath,
    [bool]$TransparentBg = $false,
    [float]$Scale = 1.0
  )

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  if ($TransparentBg) {
    $g.Clear([System.Drawing.Color]::Transparent)
  } else {
    $bgColor = [System.Drawing.Color]::FromArgb(255, 240, 246, 253) # 偏蓝调极简白
    $g.Clear($bgColor)
  }

  # 竖向圆角矩形
  $rectW = $Size * 0.44 * $Scale
  $rectH = $Size * 0.72 * $Scale
  $rectX = ($Size - $rectW) / 2.0
  $rectY = ($Size - $rectH) / 2.0
  $radius = $Size * 0.055 * $Scale

  $rectPath = New-RoundedRectPath -X $rectX -Y $rectY -W $rectW -H $rectH -R $radius

  # 纯白内底
  $fillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
  $g.FillPath($fillBrush, $rectPath)

  # 极简靛蓝细边框
  $strokeW = [Math]::Max(2.0, $Size * 0.022 * $Scale)
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 37, 87, 214), $strokeW)
  $g.DrawPath($pen, $rectPath)

  # 竖排「周」「易」二字
  $fontFamily = $null
  foreach ($fname in @('STSong', 'SimSun', 'NSimSun', 'KaiTi', 'Microsoft YaHei')) {
    try {
      $ff = New-Object System.Drawing.FontFamily($fname)
      $fontFamily = $ff
      break
    } catch {}
  }

  $fontSize = $Size * 0.215 * $Scale
  $font = New-Object System.Drawing.Font($fontFamily, $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 26, 62, 153))

  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

  $topCenterY = $rectY + $rectH * 0.31
  $botCenterY = $rectY + $rectH * 0.71
  $centerX = $Size / 2.0

  $g.DrawString('周', $font, $textBrush, $centerX, $topCenterY, $sf)
  $g.DrawString('易', $font, $textBrush, $centerX, $botCenterY, $sf)

  $dir = Split-Path -Parent $OutPath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $bmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

  $sf.Dispose(); $textBrush.Dispose(); $font.Dispose(); $pen.Dispose(); $fillBrush.Dispose(); $rectPath.Dispose(); $g.Dispose(); $bmp.Dispose()
}

$root = Split-Path -Parent $PSScriptRoot
$assetsDir = Join-Path $root 'assets'
Draw-ZhouYiIcon -Size 1024 -OutPath (Join-Path $assetsDir 'icon-full.png') -TransparentBg $false -Scale 1.0
Draw-ZhouYiIcon -Size 1024 -OutPath (Join-Path $assetsDir 'icon-foreground.png') -TransparentBg $true -Scale 0.72

# 如果 android 工程已存在，直接生成全套 mipmap 图标
$resDir = Join-Path $root 'android\app\src\main\res'
if (Test-Path $resDir) {
  $densities = @{
    'mipmap-mdpi' = @(48, 108)
    'mipmap-hdpi' = @(72, 162)
    'mipmap-xhdpi' = @(96, 216)
    'mipmap-xxhdpi' = @(144, 324)
    'mipmap-xxxhdpi' = @(192, 432)
  }
  foreach ($kv in $densities.GetEnumerator()) {
    $dDir = Join-Path $resDir $kv.Key
    $legacySize = $kv.Value[0]
    $fgSize = $kv.Value[1]
    Draw-ZhouYiIcon -Size $legacySize -OutPath (Join-Path $dDir 'ic_launcher.png') -TransparentBg $false -Scale 1.0
    Draw-ZhouYiIcon -Size $legacySize -OutPath (Join-Path $dDir 'ic_launcher_round.png') -TransparentBg $false -Scale 0.92
    Draw-ZhouYiIcon -Size $fgSize -OutPath (Join-Path $dDir 'ic_launcher_foreground.png') -TransparentBg $true -Scale 0.66
  }
  Write-Output 'ANDROID_MIPMAP_ICONS_GENERATED'
}

Write-Output 'BASE_ICONS_GENERATED'
