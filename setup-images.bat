@echo off
echo =======================================
echo  KURTI LUXE — Image Setup
echo =======================================
echo.

set SRC=C:\Users\relax\.gemini\antigravity-ide\brain\0f5e2dd4-b8fb-431c-a94d-2178187e4334
set DST=%~dp0images

if not exist "%DST%" mkdir "%DST%"

echo Copying product images...
echo.

copy /Y "%SRC%\kurti_teal_floral_1781457582361.png"     "%DST%\kurti1.png" && echo [OK] kurti1.png - Teal Garden Bloom
copy /Y "%SRC%\kurti_mint_silk_1781457594869.png"        "%DST%\kurti2.png" && echo [OK] kurti2.png - Mint Shimmer Silk
copy /Y "%SRC%\kurti_rust_bandhani_1781457608277.png"   "%DST%\kurti3.png" && echo [OK] kurti3.png - Rust Bandhani Wrap
copy /Y "%SRC%\kurti_dusty_rose_1781457621472.png"       "%DST%\kurti4.png" && echo [OK] kurti4.png - Dusty Rose Linen
copy /Y "%SRC%\kurti_marigold_anarkali_1781457635636.png" "%DST%\kurti5.png" && echo [OK] kurti5.png - Marigold Anarkali

echo.
echo =======================================
echo  Setup complete! All images copied.
echo  You can now open index.html in your
echo  browser or deploy to Vercel.
echo =======================================
echo.
pause
