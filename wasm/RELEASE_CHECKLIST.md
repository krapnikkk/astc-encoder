# NPM 发布检查清单

## 📋 发布前检查

### 1. 文件结构 ✅

```
wasm/
├── dist/                       ← npm 发布目录
│   ├── astcenc.js             ✓ 34 KB
│   ├── astcenc.wasm           ✓ 212 KB
│   └── astcenc.d.ts           ✓ 9.5 KB
├── package.json               ✓
├── .npmignore                 ✓
├── LICENSE                    ✓
├── README.md                  需要从 NPM_README.md 创建
└── PUBLISH.md                 ✓ 发布指南
```

### 2. package.json 配置 ⚠️

需要更新的字段：

```json
{
  "name": "astc-encoder-wasm",                    ← 确认包名
  "version": "1.0.0",                             ← 更新版本号
  "author": "Your Name <your.email@example.com>", ← 更新作者信息
  "repository": {
    "url": "git+https://github.com/yourusername/astc-encoder-wasm.git"  ← 更新仓库 URL
  },
  "bugs": {
    "url": "https://github.com/yourusername/astc-encoder-wasm/issues"   ← 更新 issues URL
  },
  "homepage": "https://github.com/yourusername/astc-encoder-wasm#readme" ← 更新主页 URL
}
```

### 3. README.md 准备 ⚠️

```bash
# 方式 1: 复制 NPM_README.md
cp NPM_README.md README.md

# 方式 2: 运行准备脚本
./prepare-publish.sh   # Linux/Mac
prepare-publish.bat    # Windows
```

然后编辑 `README.md`，替换所有占位符：
- `yourusername` → 你的 GitHub 用户名
- 更新徽章链接
- 更新示例代码（如果需要）

## 🚀 发布步骤

### Step 1: 构建项目

```bash
cd wasm/build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
emmake make
```

构建后，文件会自动复制到 `dist/` 目录。

### Step 2: 准备发布

```bash
cd wasm

# Windows
prepare-publish.bat

# Linux/Mac
./prepare-publish.sh
```

### Step 3: 检查打包内容

```bash
npm pack --dry-run
```

确保输出包含：
- ✅ dist/astcenc.js
- ✅ dist/astcenc.wasm
- ✅ dist/astcenc.d.ts
- ✅ README.md
- ✅ LICENSE
- ✅ package.json

### Step 4: 本地测试

```bash
# 创建链接
npm link

# 在测试项目中
cd /path/to/test-project
npm link astc-encoder-wasm

# 测试导入
node -e "import('astc-encoder-wasm').then(m => m.default().then(mod => console.log(mod.getVersion())))"
```

### Step 5: 更新版本

```bash
# 补丁版本 (1.0.0 → 1.0.1)
npm version patch

# 次版本 (1.0.0 → 1.1.0)
npm version minor

# 主版本 (1.0.0 → 2.0.0)
npm version major
```

### Step 6: 登录 npm

```bash
npm login
```

输入：
- Username: ___________
- Password: ___________
- Email: ___________
- One-time password: ___________

### Step 7: 发布

```bash
# 首次发布
npm publish

# 如果包名被占用，使用 scoped package
npm publish --access public
```

### Step 8: 验证发布

```bash
# 查看 npm 页面
# https://www.npmjs.com/package/astc-encoder-wasm

# 在新目录测试安装
mkdir test-install && cd test-install
npm init -y
npm install astc-encoder-wasm

# 测试
node -e "require('astc-encoder-wasm')().then(m => console.log(m.getVersion()))"
```

### Step 9: 创建 Git Tag

```bash
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

## ✅ 发布检查清单

### 发布前

- [ ] 代码已提交到 Git
- [ ] 所有测试通过
- [ ] 构建成功（`dist/` 包含 3 个文件）
- [ ] 版本号已更新
- [ ] README.md 已更新（从 NPM_README.md）
- [ ] package.json 元数据已更新（author, repository, etc.）
- [ ] LICENSE 文件存在
- [ ] .npmignore 正确配置
- [ ] `npm pack --dry-run` 输出正确
- [ ] 本地链接测试通过

### 发布后

- [ ] npm 页面可访问
- [ ] 在新项目中安装成功
- [ ] TypeScript 类型工作正常
- [ ] 导入和使用无错误
- [ ] 创建 Git tag
- [ ] 更新 GitHub Release

## 📦 包大小

当前大小：
- **astcenc.js**: 34 KB
- **astcenc.wasm**: 212 KB
- **astcenc.d.ts**: 9.5 KB
- **总计**: ~256 KB

## 🔧 故障排查

### 问题：包名已存在

**解决方案**: 使用 scoped package

```json
{
  "name": "@yourusername/astc-encoder-wasm"
}
```

### 问题：TypeScript 类型不工作

**检查**:
1. `package.json` 中有 `"types": "dist/astcenc.d.ts"`
2. `dist/astcenc.d.ts` 存在
3. 重新安装包

### 问题：WASM 文件加载失败

**检查**:
1. `.npmignore` 不要排除 `dist/` 目录
2. `package.json` 的 `files` 字段包含 `dist/`
3. 使用 `npm pack` 验证 .wasm 文件被包含

### 问题：文件缺失

**解决方案**:
```bash
# 重新复制文件
npm run copy-dist

# 或手动复制
cp build/astcenc.* dist/
```

## 📝 版本历史示例

```
v1.0.0 (2025-01-01)
- Initial release
- Support for 24 ASTC block sizes
- TypeScript definitions
- Browser and Node.js support

v1.0.1 (2025-01-15)
- Fix: Memory leak in decompression
- Docs: Add more examples

v1.1.0 (2025-02-01)
- Feature: Add streaming compression API
- Performance: 20% faster compression
```

## 🔗 相关链接

- [npm 文档](https://docs.npmjs.com/)
- [语义化版本](https://semver.org/lang/zh-CN/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 💡 提示

1. **首次发布**：仔细检查所有元数据
2. **版本更新**：遵循语义化版本规则
3. **测试充分**：发布前在多个环境测试
4. **文档清晰**：README 应包含清晰的使用示例
5. **及时响应**：关注 GitHub Issues 和 npm 反馈

---

**准备发布？** 按照上述步骤检查每一项，确保万无一失！ 🚀
