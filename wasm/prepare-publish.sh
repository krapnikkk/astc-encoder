#!/bin/bash

# ASTC Encoder WASM - NPM 发布准备脚本

set -e

echo "=========================================="
echo "ASTC Encoder WASM - Preparing for Publish"
echo "=========================================="

# 1. 检查必要文件
echo ""
echo "1. Checking required files..."

if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found"
    exit 1
fi

if [ ! -f "LICENSE" ]; then
    echo "❌ Error: LICENSE not found"
    exit 1
fi

echo "✅ Required files found"

# 2. 检查 dist 目录
echo ""
echo "2. Checking dist directory..."

if [ ! -d "dist" ]; then
    echo "⚠️  Warning: dist directory not found, creating..."
    mkdir -p dist
fi

# 3. 复制构建文件到 dist
echo ""
echo "3. Copying build artifacts to dist..."

if [ -f "build/astcenc.js" ]; then
    cp build/astcenc.js dist/
    echo "✅ Copied astcenc.js"
else
    echo "❌ Error: build/astcenc.js not found. Run build first!"
    exit 1
fi

if [ -f "build/astcenc.wasm" ]; then
    cp build/astcenc.wasm dist/
    echo "✅ Copied astcenc.wasm"
else
    echo "❌ Error: build/astcenc.wasm not found. Run build first!"
    exit 1
fi

if [ -f "build/astcenc.d.ts" ]; then
    cp build/astcenc.d.ts dist/
    echo "✅ Copied astcenc.d.ts"
else
    echo "⚠️  Warning: astcenc.d.ts not found in build, checking dist..."
    if [ ! -f "dist/astcenc.d.ts" ]; then
        echo "❌ Error: astcenc.d.ts not found. Please ensure it exists!"
        exit 1
    fi
fi

# 4. 准备 README
echo ""
echo "4. Preparing README.md..."

if [ -f "NPM_README.md" ]; then
    cp NPM_README.md README.md
    echo "✅ Created README.md from NPM_README.md"
elif [ ! -f "README.md" ]; then
    echo "❌ Error: Neither README.md nor NPM_README.md found!"
    exit 1
else
    echo "✅ README.md already exists"
fi

# 5. 验证 dist 目录内容
echo ""
echo "5. Verifying dist contents..."

REQUIRED_FILES=("astcenc.js" "astcenc.wasm" "astcenc.d.ts")
ALL_PRESENT=true

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "dist/$file" ]; then
        SIZE=$(ls -lh "dist/$file" | awk '{print $5}')
        echo "✅ dist/$file ($SIZE)"
    else
        echo "❌ Missing: dist/$file"
        ALL_PRESENT=false
    fi
done

if [ "$ALL_PRESENT" = false ]; then
    echo ""
    echo "❌ Error: Some required files are missing in dist/"
    exit 1
fi

# 6. 显示包信息
echo ""
echo "6. Package information:"
echo "----------------------------------------"

if command -v jq &> /dev/null; then
    echo "Name:    $(jq -r .name package.json)"
    echo "Version: $(jq -r .version package.json)"
    echo "License: $(jq -r .license package.json)"
else
    echo "Package name and version from package.json:"
    grep -E "\"(name|version|license)\"" package.json | head -3
fi

# 7. 运行 npm pack 预览
echo ""
echo "7. Running npm pack (dry-run)..."
echo "----------------------------------------"

npm pack --dry-run 2>&1 | grep -E "(npm notice|Tarball Contents)" || true

# 8. 完成
echo ""
echo "=========================================="
echo "✅ Preparation completed successfully!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Review the files that will be published above"
echo "2. Update version: npm version patch|minor|major"
echo "3. Test locally: npm link"
echo "4. Publish: npm publish"
echo ""
echo "For detailed instructions, see PUBLISH.md"
