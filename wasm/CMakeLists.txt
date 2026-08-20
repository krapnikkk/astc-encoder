# SPDX-License-Identifier: Apache-2.0

cmake_minimum_required(VERSION 3.15)
project(astcenc-wasm VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Reuse the upstream target instead of duplicating its source manifest. This
# keeps the binding patch small and lets upstream source changes flow through
# without manually maintaining a second file list.
set(ASTCENC_ISA_NONE ON CACHE BOOL "" FORCE)
set(ASTCENC_CLI OFF CACHE BOOL "" FORCE)
set(ASTCENC_SHAREDLIB OFF CACHE BOOL "" FORCE)
set(ASTCENC_DECOMPRESSOR OFF CACHE BOOL "" FORCE)
set(ASTCENC_DIAGNOSTICS OFF CACHE BOOL "" FORCE)
set(ASTCENC_INVARIANCE ON CACHE BOOL "" FORCE)
set(ASTCENC_WERROR OFF CACHE BOOL "" FORCE)
set(ASTCENC_UNITTEST OFF CACHE BOOL "" FORCE)
set(BUILD_TESTING OFF CACHE BOOL "" FORCE)

add_subdirectory(.. upstream)

add_executable(astcenc src/astcenc_wasm.cpp)
target_link_libraries(astcenc PRIVATE astcenc-none-static)
target_compile_options(astcenc PRIVATE -Wall -Wextra -Wpedantic -Wno-unused-parameter)

set_target_properties(astcenc PROPERTIES
    OUTPUT_NAME "astcenc"
    LINK_FLAGS "-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 -s EXPORTED_RUNTIME_METHODS=[cwrap,ccall] -s MODULARIZE=1 -s EXPORT_NAME=createASTCModule -s ENVIRONMENT=web,worker -s MALLOC=emmalloc -s INITIAL_MEMORY=33554432 -s MAXIMUM_MEMORY=2147483648 --bind -s DISABLE_EXCEPTION_CATCHING=0 -s EXPORT_ES6=1 -s SINGLE_FILE=0"
)
