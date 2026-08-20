# ASTC WebAssembly binding

This directory contains the project-owned browser binding layered on top of
Arm astc-encoder 5.7.0.

The binding exposes 2D and 3D LDR encode/decode operations through Emscripten
and builds the upstream `astcenc-none-static` target. Keeping the upstream
source manifest in its official CMake target avoids duplicating codec source
lists in this patch.

Build from this directory with the pinned Emscripten SDK activated:

```sh
mkdir -p build
cd build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
cmake --build . --config Release
```

Published files are copied to `public/assets/wasm/astc/` by the parent
application's `scripts/wasm/build-all.mjs` orchestrator.
