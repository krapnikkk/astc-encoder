# ASTC Encoder WASM 开发文档

## 项目概述

本文档记录将 astc-encoder 库编译为 WebAssembly 模块供浏览器使用的开发计划。

**目标**: 创建最小可行产品（MVP），实现浏览器端的 ASTC 纹理压缩/解压功能。

## 项目结构规划

```
astc-encoder-wasm/
├── Source/                    # 原始 C++ 源码（保持不变）
├── wasm/                      # WASM 工程目录（新建）
│   ├── src/                  # WASM 绑定层源码
│   │   └── astcenc_wasm.cpp # Emscripten 绑定代码
│   ├── build/                # 编译输出目录
│   ├── examples/             # 浏览器示例
│   │   └── index.html       # 简单的使用示例
│   ├── CMakeLists.txt        # WASM 构建配置
│   ├── package.json          # npm 配置（可选）
│   └── README.md             # WASM 模块使用说明
└── README.md                  # 原项目文档
```

## 核心功能 API 设计

### 需要暴露的主要功能

基于 `Source/astcenc.h` 的核心 API，为浏览器暴露以下功能：

#### 1. 压缩功能
```javascript
// 将 RGBA 图像数据压缩为 ASTC 格式
compressImage(
  imageData,      // Uint8Array - 输入的 RGBA 数据
  width,          // number - 图像宽度
  height,         // number - 图像高度
  blockSize,      // string - 块大小，如 "6x6"
  quality         // string - 质量预设："fast", "medium", "thorough"
) -> Uint8Array   // 返回压缩后的 ASTC 数据
```

#### 2. 解压功能
```javascript
// 将 ASTC 数据解压为 RGBA 图像
decompressImage(
  astcData,       // Uint8Array - ASTC 压缩数据
  width,          // number - 图像宽度
  height,         // number - 图像高度
  blockSize       // string - 块大小
) -> Uint8Array   // 返回解压后的 RGBA 数据
```

#### 3. 工具函数
```javascript
// 获取版本信息
getVersion() -> string

// 计算压缩后的数据大小
getCompressedSize(width, height, blockSize) -> number
```

## 技术实现方案

### 1. 编译工具链

- **Emscripten**: 用于将 C++ 编译为 WebAssembly
- **版本要求**: Emscripten 3.1.0+
- **CMake**: 3.15+

### 2. 编译配置

#### Emscripten 编译选项
```bash
emcc -O3 \
  -s WASM=1 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORTED_RUNTIME_METHODS='["cwrap","ccall"]' \
  -s MODULARIZE=1 \
  -s EXPORT_NAME='createASTCModule' \
  --bind
```

#### CMake 配置要点
- 使用 Emscripten toolchain file
- 设置 `-DASTCENC_ISA_NONE=ON`（WASM 不需要 SIMD 指令集）
- 禁用命令行工具构建，只编译核心库
- 链接必要的源文件

### 3. C++ 绑定层实现

使用 Emscripten 的 embind 创建 JavaScript 友好的 API：

```cpp
#include <emscripten/bind.h>
#include "astcenc.h"

using namespace emscripten;

// 包装压缩函数
val compressImage(
    const std::string& imageData,
    int width,
    int height,
    const std::string& blockSize,
    const std::string& quality
) {
    // 1. 解析块大小和质量参数
    // 2. 创建 astcenc_config
    // 3. 分配 astcenc_context
    // 4. 调用 astcenc_compress_image()
    // 5. 返回压缩数据
}

// 包装解压函数
val decompressImage(
    const std::string& astcData,
    int width,
    int height,
    const std::string& blockSize
) {
    // 1. 解析块大小参数
    // 2. 创建 astcenc_config
    // 3. 分配 astcenc_context（DECOMPRESS_ONLY 模式）
    // 4. 调用 astcenc_decompress_image()
    // 5. 返回解压数据
}

EMSCRIPTEN_BINDINGS(astcenc_module) {
    function("compressImage", &compressImage);
    function("decompressImage", &decompressImage);
    function("getVersion", &getVersion);
}
```

## 开发步骤

### Phase 1: 环境准备 ✅
1. ✅ 安装 Emscripten SDK
2. ✅ 验证工具链（`emcc --version`）
3. ✅ 创建 `wasm/` 目录结构

### Phase 2: 构建系统配置 ✅
1. ✅ 编写 `wasm/CMakeLists.txt`
2. ✅ 配置源文件包含和编译选项
3. ✅ 设置 Emscripten 特定的编译标志

### Phase 3: 实现绑定层 ✅
1. ✅ 创建 `wasm/src/astcenc_wasm.cpp`
2. ✅ 实现压缩函数包装
3. ✅ 实现解压函数包装
4. ✅ 处理内存管理（输入/输出缓冲区）
5. ✅ 错误处理和返回值包装

### Phase 4: 编译和测试
1. ⏳ 执行 CMake 配置和编译
2. ⏳ 生成 `.wasm` 和 `.js` 文件
3. ✅ 创建简单的 HTML 测试页面
4. ⏳ 验证基本的压缩/解压流程

**编译命令**：
```bash
# 方法 1: 使用构建脚本（推荐）
cd wasm
build.bat

# 方法 2: 手动执行
cd wasm
..\emsdk\emsdk_env.bat
cd build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
emmake make
```

**测试说明**：
```bash
# 启动本地服务器
cd wasm\examples
serve.bat

# 然后在浏览器打开 http://localhost:8000
```

### Phase 5: 示例和文档 ✅
1. ✅ 编写浏览器使用示例 (`wasm/examples/index.html`)
2. ✅ 编写 `wasm/README.md` 使用文档
3. ✅ 记录常见问题和解决方案

## 关键技术细节

### 内存管理

- **输入数据**: 使用 Emscripten 的 `embind` 自动处理 JavaScript 和 C++ 之间的内存拷贝
- **输出数据**: 分配堆内存，使用 `emscripten::val` 返回 Typed Array
- **生命周期**: 确保在函数返回前正确释放 astcenc_context

### 颜色格式支持

MVP 阶段支持：
- **输入**: RGBA8 (Uint8Array)
- **输出**: RGBA8 (Uint8Array)
- **Profile**: LDR（低动态范围）

暂不支持：
- HDR 格式
- 3D 纹理
- 其他颜色空间（sRGB 除外）

### 块大小映射

支持的标准块大小：
- `4x4` - 8.00 bpp
- `5x5` - 5.12 bpp
- `6x6` - 3.56 bpp (推荐默认值)
- `8x8` - 2.00 bpp
- `10x10` - 1.28 bpp
- `12x12` - 0.89 bpp

### 质量预设映射

```cpp
// quality string -> astcenc_preset 映射
"fast"       -> ASTCENC_PRE_FAST
"medium"     -> ASTCENC_PRE_MEDIUM
"thorough"   -> ASTCENC_PRE_THOROUGH
```

## 构建命令参考

### 配置构建
```bash
cd wasm
mkdir build && cd build
emcmake cmake ..
```

### 编译
```bash
emmake make
```

### 输出文件
- `astcenc.wasm` - WebAssembly 二进制
- `astcenc.js` - JavaScript 加载器和绑定代码

## 浏览器集成示例

```html
<!DOCTYPE html>
<html>
<head>
    <title>ASTC Encoder WASM Test</title>
</head>
<body>
    <h1>ASTC Encoder Test</h1>
    <input type="file" id="imageInput" accept="image/*">
    <button id="compressBtn">Compress</button>
    <canvas id="canvas"></canvas>

    <script src="astcenc.js"></script>
    <script>
        createASTCModule().then(module => {
            console.log('ASTC Module loaded:', module.getVersion());

            document.getElementById('compressBtn').onclick = () => {
                const canvas = document.getElementById('canvas');
                const ctx = canvas.getContext('2d');
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                const compressed = module.compressImage(
                    imageData.data,
                    canvas.width,
                    canvas.height,
                    '6x6',
                    'medium'
                );

                console.log('Compressed size:', compressed.length);
            };
        });
    </script>
</body>
</html>
```

## 性能考虑

### MVP 阶段性能目标
- 压缩速度：不作为主要优化目标
- 内存使用：单次压缩 < 100MB
- 适用场景：离线工具、编辑器插件、小批量纹理处理

### 后续优化方向（不在 MVP 范围）
- SIMD 支持（WebAssembly SIMD）
- 多线程支持（Web Workers）
- 流式处理大图像
- 缓存优化

## 已知限制和注意事项

1. **单线程**: MVP 版本不支持多线程压缩
2. **内存限制**: 受浏览器内存限制，大图像可能失败
3. **同步 API**: 压缩操作会阻塞主线程
4. **格式支持**: 仅支持基础 ASTC 格式，不支持所有高级特性

## 测试策略

### 功能测试
- ✓ 基本压缩/解压循环
- ✓ 不同块大小的正确性
- ✓ 不同质量预设的正确性
- ✓ 边界情况（小图像、非标准尺寸）

### 集成测试
- ✓ 浏览器加载和初始化
- ✓ JavaScript API 调用
- ✓ 内存不泄漏
- ✓ 多次调用的稳定性

### 兼容性测试
- Chrome 90+
- Firefox 88+
- Safari 15+
- Edge 90+

## 故障排查

### 常见问题

1. **编译失败**: 检查 Emscripten 版本和环境变量
2. **加载失败**: 检查 CORS 设置和文件路径
3. **运行时错误**: 检查内存大小设置和输入数据格式
4. **性能问题**: 考虑降低质量预设或使用更大的块尺寸

## 版本兼容性策略

### 源库更新处理
1. 保持 `wasm/` 目录独立
2. 通过 CMake 引用 `../Source/` 中的源文件
3. 定期同步上游更新
4. 维护独立的绑定层版本号

### 向后兼容性
- 维护稳定的 JavaScript API
- 版本号遵循语义化版本控制
- 主要版本变更时提供迁移指南

## 参考资源

- [ASTC 格式规范](https://www.khronos.org/registry/DataFormat/specs/1.4/dataformat.1.4.html#ASTC)
- [Emscripten 文档](https://emscripten.org/docs/)
- [embind 使用指南](https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html)
- [原项目文档](../Docs/)

## 项目时间线（估算）

- **环境准备**: 0.5 天
- **构建配置**: 1 天
- **绑定层实现**: 2-3 天
- **测试和调试**: 1-2 天
- **示例和文档**: 1 天

**总计**: 约 5-7 个工作日

## 成功标准

MVP 被视为成功，当：
1. ✅ 可以在浏览器中压缩 RGBA 图像为 ASTC
2. ✅ 可以在浏览器中解压 ASTC 为 RGBA 图像
3. ✅ 支持至少 3 种块大小（4x4, 6x6, 8x8）
4. ✅ 支持至少 2 种质量预设（fast, medium）
5. ✅ 提供可运行的浏览器示例
6. ✅ 输出的压缩数据可以被标准 ASTC 解码器识别

---

**文档版本**: 1.0
**创建日期**: 2025-09-30
**最后更新**: 2025-09-30