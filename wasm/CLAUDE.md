# ASTC Encoder WASM Module

WebAssembly 版本的 ASTC 纹理压缩/解压库。

## 构建步骤

### 1. 激活 Emscripten 环境

在 Windows 上，首先激活 Emscripten SDK：

```bash
cd E:\Coding\astc-encoder-wasm
emsdk\emsdk_env.bat
```

### 2. 配置项目

```bash
cd wasm\build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
```

### 3. 编译

```bash
emmake make
```

或者直接使用提供的构建脚本：

```bash
cd wasm
build.bat
```

## 输出文件

编译成功后，会在 `wasm/build/` 目录下生成：

- `astcenc.wasm` - WebAssembly 二进制文件
- `astcenc.js` - JavaScript 加载器和绑定代码

## JavaScript API

### 加载模块

```javascript
createASTCModule().then(module => {
    console.log('ASTC Module loaded');
    console.log(module.getVersion());
});
```

### 压缩图像

```javascript
const result = module.compressImage(
    imageData.data,  // Uint8Array - RGBA 数据
    width,           // 图像宽度
    height,          // 图像高度
    '6x6',           // 块大小
    'medium'         // 质量: 'fastest', 'fast', 'medium', 'thorough', 'exhaustive'
);

if (result.success) {
    console.log('Compressed:', result.data);
    console.log('Size:', result.size);
} else {
    console.error('Error:', result.error);
}
```

### 解压图像

```javascript
const result = module.decompressImage(
    compressedData,  // Uint8Array - ASTC 压缩数据
    width,           // 原始图像宽度
    height,          // 原始图像高度
    '6x6'            // 块大小（必须与压缩时相同）
);

if (result.success) {
    console.log('Decompressed:', result.data);
    console.log('Dimensions:', result.width, 'x', result.height);
} else {
    console.error('Error:', result.error);
}
```

### 工具函数

```javascript
// 计算压缩后的数据大小
const size = module.getCompressedSize(1024, 1024, '6x6');

// 获取版本信息
const version = module.getVersion();
```

## 支持的块大小

- `4x4` - 8.00 bpp
- `5x4`, `5x5` - 5.12-6.40 bpp
- `6x5`, `6x6` - 3.56-4.27 bpp (推荐)
- `8x5`, `8x6`, `8x8` - 2.00-3.20 bpp
- `10x5`, `10x6`, `10x8`, `10x10` - 1.28-2.56 bpp
- `12x10`, `12x12` - 0.89-1.07 bpp

## 支持的质量预设

- `fastest` - 最快速度，最低质量
- `fast` - 快速
- `medium` - 中等质量（推荐）
- `thorough` - 高质量
- `verythorough` - 非常高质量
- `exhaustive` - 最高质量，最慢速度

## 示例

查看 `examples/index.html` 获取完整的浏览器使用示例。

## 注意事项

1. **必须通过 HTTP 服务器访问**：由于 WebAssembly 的安全限制，不能使用 `file://` 协议直接打开 HTML 文件。

2. **内存限制**：初始内存为 32MB，最大 2GB。超大图像可能失败。

3. **同步 API**：当前 API 是同步的，大图像压缩会阻塞主线程。考虑在 Web Worker 中使用。

4. **数据格式**：
   - 输入：RGBA8（每像素 4 字节）
   - 输出：ASTC 压缩格式（每块 16 字节）

## 故障排查

### CMake 配置失败

确保已正确激活 Emscripten 环境：
```bash
emsdk\emsdk_env.bat
emcc --version  # 应该显示版本信息
```

### 编译错误

检查 CMakeLists.txt 中的源文件路径是否正确。所有源文件应该相对于 `../Source/` 目录。

### 运行时错误

在浏览器控制台查看详细错误信息。常见问题：
- CORS 错误：需要通过 HTTP 服务器访问
- 内存不足：尝试压缩较小的图像或增加内存限制
- 参数错误：检查块大小格式和数据大小是否匹配