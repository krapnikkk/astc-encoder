#  SPDX-License-Identifier: Apache-2.0
#  ----------------------------------------------------------------------------
#  ASTC Encoder WASM Build Configuration
#  ----------------------------------------------------------------------------

cmake_minimum_required(VERSION 3.15)

project(astcenc-wasm VERSION 1.0.0)

set(CMAKE_CXX_STANDARD 14)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# 设置为 WASM 构建（使用 ISA_NONE，不使用 SIMD）
set(ASTCENC_ISA_NONE ON)
set(ASTCENC_CLI OFF)
set(ASTCENC_SHAREDLIB OFF)
set(ASTCENC_DECOMPRESSOR OFF)
set(ASTCENC_DIAGNOSTICS OFF)
set(ASTCENC_INVARIANCE ON)
set(ASTCENC_WERROR OFF)

# 核心库源文件列表（来自 ../Source/）
set(ASTCENC_CORE_SOURCES
    ../Source/astcenc_averages_and_directions.cpp
    ../Source/astcenc_block_sizes.cpp
    ../Source/astcenc_color_quantize.cpp
    ../Source/astcenc_color_unquantize.cpp
    ../Source/astcenc_compress_symbolic.cpp
    ../Source/astcenc_compute_variance.cpp
    ../Source/astcenc_decompress_symbolic.cpp
    ../Source/astcenc_diagnostic_trace.cpp
    ../Source/astcenc_entry.cpp
    ../Source/astcenc_find_best_partitioning.cpp
    ../Source/astcenc_ideal_endpoints_and_weights.cpp
    ../Source/astcenc_image.cpp
    ../Source/astcenc_integer_sequence.cpp
    ../Source/astcenc_mathlib.cpp
    ../Source/astcenc_mathlib_softfloat.cpp
    ../Source/astcenc_partition_tables.cpp
    ../Source/astcenc_percentile_tables.cpp
    ../Source/astcenc_pick_best_endpoint_format.cpp
    ../Source/astcenc_quantization.cpp
    ../Source/astcenc_symbolic_physical.cpp
    ../Source/astcenc_weight_align.cpp
    ../Source/astcenc_weight_quant_xfer_tables.cpp
)

# WASM 绑定层源文件
set(ASTCENC_WASM_SOURCES
    src/astcenc_wasm.cpp
)

# 创建可执行目标（Emscripten 会将其编译为 .wasm + .js）
add_executable(astcenc
    ${ASTCENC_CORE_SOURCES}
    ${ASTCENC_WASM_SOURCES}
)

# 包含头文件目录
target_include_directories(astcenc
    PRIVATE
        ../Source
        src
)

# 核心编译定义
target_compile_definitions(astcenc
    PRIVATE
        ASTCENC_NEON=0
        ASTCENC_SVE=0
        ASTCENC_SSE=0
        ASTCENC_AVX=0
        ASTCENC_POPCNT=0
        ASTCENC_F16C=0
)

# 基础编译选项
target_compile_options(astcenc
    PRIVATE
        -Wall
        -Wextra
        -Wpedantic
        -Wno-unused-parameter
        -Wno-cast-align
        -Wno-sign-conversion
)

# Emscripten 链接选项和输出名称
set_target_properties(astcenc PROPERTIES
    OUTPUT_NAME "astcenc"
    LINK_FLAGS "-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 -s EXPORTED_RUNTIME_METHODS=[cwrap,ccall] -s MODULARIZE=1 -s EXPORT_NAME=createASTCModule -s ENVIRONMENT=web,worker -s MALLOC=emmalloc -s INITIAL_MEMORY=33554432 -s MAXIMUM_MEMORY=2147483648 --bind -s DISABLE_EXCEPTION_CATCHING=0 -s EXPORT_ES6=1 -s SINGLE_FILE=0"
)

# Emscripten 会在构建目录生成 .wasm 和 .js 文件
# 文件会自动输出到 CMAKE_CURRENT_BINARY_DIR (即 build 目录)

# 自动复制构建产物到 dist 目录（兼容示例/本地调试）
set(DIST_DIR "${CMAKE_CURRENT_SOURCE_DIR}/dist")

# 创建 dist 目录
add_custom_command(TARGET astcenc POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E make_directory ${DIST_DIR}
    COMMENT "Creating dist directory..."
)

# 复制 .js 文件
add_custom_command(TARGET astcenc POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy
        ${CMAKE_CURRENT_BINARY_DIR}/astcenc.js
        ${DIST_DIR}/astcenc.js
    COMMENT "Copying astcenc.js to dist..."
)

# 复制 .wasm 文件
add_custom_command(TARGET astcenc POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy
        ${CMAKE_CURRENT_BINARY_DIR}/astcenc.wasm
        ${DIST_DIR}/astcenc.wasm
    COMMENT "Copying astcenc.wasm to dist..."
)

# 打印配置信息
message(STATUS "========================================")
message(STATUS "ASTC Encoder WASM Build Configuration")
message(STATUS "========================================")
message(STATUS "C++ Standard: ${CMAKE_CXX_STANDARD}")
message(STATUS "Build Type: ${CMAKE_BUILD_TYPE}")
message(STATUS "Source Directory: ${CMAKE_CURRENT_SOURCE_DIR}")
message(STATUS "Binary Directory: ${CMAKE_CURRENT_BINARY_DIR}")
message(STATUS "Output Directory: ${CMAKE_CURRENT_SOURCE_DIR}/build")
message(STATUS "Dist Directory: ${DIST_DIR}")
message(STATUS "========================================")
