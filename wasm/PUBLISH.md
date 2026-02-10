# NPM 发布指南

本文档说明如何将 ASTC Encoder WASM 发布到 npm。

## 文件结构

```
wasm/
├── dist/                    # npm 发布目录
│   ├── astcenc.js          # WASM 加载器
│   ├── astcenc.wasm        # WebAssembly 二进制
│   └── astcenc.d.ts        # TypeScript 类型定义
├── build/                   # CMake 构建目录
├── src/                     # 源代码（不发布）
├── examples/                # 示例（不发布）
├── package.json            # npm 配置
├── .npmignore              # npm 忽略文件
├── NPM_README.md           # npm 文档模板
└── LICENSE                 # 许可证
```

## 发布前准备

### 1. 确保所有文件都已构建

```bash
cd wasm/build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
emmake make
```

构建完成后，文件会自动复制到 `dist/` 目录。

### 2. 检查 dist 目录内容

```bash
ls -la wasm/dist/
```

应该包含：
- ✅ astcenc.js
- ✅ astcenc.wasm
- ✅ astcenc.d.ts

### 3. 更新版本号

编辑 `package.json` 中的版本号：

```json
{
  "version": "1.0.0"  // 更新此版本号
}
```

版本号遵循语义化版本控制（SemVer）：
- **主版本号（Major）**: 不兼容的 API 变更
- **次版本号（Minor）**: 向后兼容的功能新增
- **修订号（Patch）**: 向后兼容的 bug 修复

### 4. 更新 README

将 `NPM_README.md` 重命名为 `README.md`：

```bash
cd wasm
cp NPM_README.md README.md
```

编辑 README.md，更新：
- GitHub 仓库 URL
- 作者信息
- 徽章链接

### 5. 更新 package.json 元数据

编辑 `package.json`：

```json
{
  "author": "Your Name <your.email@example.com>",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/yourusername/astc-encoder-wasm.git"
  },
  "bugs": {
    "url": "https://github.com/yourusername/astc-encoder-wasm/issues"
  },
  "homepage": "https://github.com/yourusername/astc-encoder-wasm#readme"
}
```

## 本地测试

### 1. 安装依赖并构建

```bash
cd wasm
npm install
npm run copy-dist
```

### 2. 创建本地链接

```bash
npm link
```

### 3. 在测试项目中使用

```bash
cd /path/to/test-project
npm link astc-encoder-wasm
```

### 4. 测试导入

```javascript
import createASTCModule from 'astc-encoder-wasm';

createASTCModule().then(module => {
  console.log(module.getVersion());
});
```

### 5. 检查打包内容

查看将要发布的文件：

```bash
npm pack --dry-run
```

这会显示所有将被包含的文件，确保：
- ✅ 包含 dist/ 目录
- ✅ 包含 README.md
- ✅ 包含 LICENSE
- ❌ 不包含 build/CMakeFiles
- ❌ 不包含 src/
- ❌ 不包含 examples/

## 发布到 npm

### 1. 登录 npm

```bash
npm login
```

输入你的 npm 用户名、密码和邮箱。

### 2. 执行发布

首次发布：

```bash
npm publish
```

如果包名已存在，使用 scoped package：

```bash
npm publish --access public
```

### 3. 更新发布

修改版本号后再次发布：

```bash
# 自动增加补丁版本号
npm version patch

# 自动增加次版本号
npm version minor

# 自动增加主版本号
npm version major

# 然后发布
npm publish
```

## 发布到 GitHub Packages（可选）

### 1. 创建 .npmrc

在 `wasm/` 目录创建 `.npmrc`：

```
@yourusername:registry=https://npm.pkg.github.com
```

### 2. 更新 package.json

```json
{
  "name": "@yourusername/astc-encoder-wasm",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

### 3. 发布

```bash
npm publish
```

## 验证发布

### 1. 在 npm 上查看

访问：https://www.npmjs.com/package/astc-encoder-wasm

### 2. 在新项目中安装

```bash
npm install astc-encoder-wasm
```

### 3. 测试功能

```javascript
import createASTCModule from 'astc-encoder-wasm';

(async () => {
  const module = await createASTCModule();
  console.log('Version:', module.getVersion());

  const size = module.getCompressedSize(512, 512, '6x6');
  console.log('Expected size:', size, 'bytes');
})();
```

## 常见问题

### 发布失败：包名已存在

使用 scoped package 或更改包名：

```json
{
  "name": "@yourusername/astc-encoder-wasm"
}
```

### 文件缺失

检查 `.npmignore` 和 `package.json` 的 `files` 字段。

### TypeScript 类型不工作

确保 `package.json` 中：

```json
{
  "types": "dist/astcenc.d.ts"
}
```

### WASM 文件加载失败

确保 `.wasm` 文件被正确包含在 npm 包中：

```bash
npm pack
tar -xzf astc-encoder-wasm-1.0.0.tgz
ls package/dist/
```

## 发布检查清单

发布前确认：

- [ ] 所有代码已提交到 Git
- [ ] 版本号已更新
- [ ] README.md 已更新
- [ ] LICENSE 文件存在
- [ ] package.json 元数据正确
- [ ] dist/ 目录包含所有必要文件
- [ ] 本地测试通过
- [ ] `npm pack --dry-run` 输出正确
- [ ] 已登录 npm
- [ ] 创建了 Git tag

## 创建 Git Tag

发布成功后，为版本创建标签：

```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

## 撤销发布

如果需要撤销（24小时内）：

```bash
npm unpublish astc-encoder-wasm@1.0.0
```

⚠️ **注意**: 撤销发布会影响已经安装的用户，谨慎使用。

## 联系支持

如有问题，请：
- 查看 [npm 文档](https://docs.npmjs.com/)
- 在 [GitHub Issues](https://github.com/yourusername/astc-encoder-wasm/issues) 提问
