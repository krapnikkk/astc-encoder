@echo off
REM ASTC Encoder WASM - NPM 发布准备脚本 (Windows)

echo ==========================================
echo ASTC Encoder WASM - Preparing for Publish
echo ==========================================

REM 1. 检查必要文件
echo.
echo 1. Checking required files...

if not exist "package.json" (
    echo Error: package.json not found
    exit /b 1
)

if not exist "LICENSE" (
    echo Error: LICENSE not found
    exit /b 1
)

echo Required files found

REM 2. 检查 dist 目录
echo.
echo 2. Checking dist directory...

if not exist "dist" (
    echo Warning: dist directory not found, creating...
    mkdir dist
)

REM 3. 复制构建文件到 dist
echo.
echo 3. Copying build artifacts to dist...

if exist "build\astcenc.js" (
    copy /Y "build\astcenc.js" "dist\" >nul
    echo Copied astcenc.js
) else (
    echo Error: build\astcenc.js not found. Run build first!
    exit /b 1
)

if exist "build\astcenc.wasm" (
    copy /Y "build\astcenc.wasm" "dist\" >nul
    echo Copied astcenc.wasm
) else (
    echo Error: build\astcenc.wasm not found. Run build first!
    exit /b 1
)

if exist "build\astcenc.d.ts" (
    copy /Y "build\astcenc.d.ts" "dist\" >nul
    echo Copied astcenc.d.ts
) else (
    echo Warning: astcenc.d.ts not found in build, checking dist...
    if not exist "dist\astcenc.d.ts" (
        echo Error: astcenc.d.ts not found. Please ensure it exists!
        exit /b 1
    )
)

REM 4. 准备 README
echo.
echo 4. Preparing README.md...

if exist "NPM_README.md" (
    copy /Y "NPM_README.md" "README.md" >nul
    echo Created README.md from NPM_README.md
) else if not exist "README.md" (
    echo Error: Neither README.md nor NPM_README.md found!
    exit /b 1
) else (
    echo README.md already exists
)

REM 5. 验证 dist 目录内容
echo.
echo 5. Verifying dist contents...

set ALL_PRESENT=1

if exist "dist\astcenc.js" (
    echo dist\astcenc.js [OK]
) else (
    echo dist\astcenc.js [MISSING]
    set ALL_PRESENT=0
)

if exist "dist\astcenc.wasm" (
    echo dist\astcenc.wasm [OK]
) else (
    echo dist\astcenc.wasm [MISSING]
    set ALL_PRESENT=0
)

if exist "dist\astcenc.d.ts" (
    echo dist\astcenc.d.ts [OK]
) else (
    echo dist\astcenc.d.ts [MISSING]
    set ALL_PRESENT=0
)

if %ALL_PRESENT%==0 (
    echo.
    echo Error: Some required files are missing in dist/
    exit /b 1
)

REM 6. 显示包信息
echo.
echo 6. Package information:
echo ----------------------------------------
findstr "\"name\"" package.json
findstr "\"version\"" package.json
findstr "\"license\"" package.json

REM 7. 完成
echo.
echo ==========================================
echo Preparation completed successfully!
echo ==========================================
echo.
echo Next steps:
echo 1. Review the dist/ directory contents
echo 2. Update version: npm version patch^|minor^|major
echo 3. Test locally: npm link
echo 4. Publish: npm publish
echo.
echo For detailed instructions, see PUBLISH.md
