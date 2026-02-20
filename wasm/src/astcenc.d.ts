// Type definitions for ASTC Encoder WASM
// Project: https://github.com/ARM-software/astc-encoder
// Definitions by: ASTC Encoder WASM Team

/**
 * Block size format string
 * - 2D formats: "4x4", "5x4", "5x5", "6x5", "6x6", "8x5", "8x6", "8x8",
 *               "10x5", "10x6", "10x8", "10x10", "12x10", "12x12"
 * - 3D formats: "3x3x3", "4x3x3", "4x4x3", "4x4x4", "5x4x4", "5x5x4",
 *               "5x5x5", "6x5x5", "6x6x5", "6x6x6"
 */
export type BlockSize =
  // 2D formats
  | '4x4' | '5x4' | '5x5' | '6x5' | '6x6'
  | '8x5' | '8x6' | '8x8'
  | '10x5' | '10x6' | '10x8' | '10x10'
  | '12x10' | '12x12'
  // 3D formats
  | '3x3x3' | '4x3x3' | '4x4x3' | '4x4x4'
  | '5x4x4' | '5x5x4' | '5x5x5'
  | '6x5x5' | '6x6x5' | '6x6x6';

/**
 * Quality preset for compression
 * - fastest: Lowest quality, fastest compression
 * - fast: Low quality, fast compression
 * - medium: Balanced quality and speed (recommended)
 * - thorough: High quality, slower compression
 * - verythorough: Very high quality, very slow compression
 * - exhaustive: Maximum quality, slowest compression
 */
export type QualityPreset =
  | 'fastest'
  | 'fast'
  | 'medium'
  | 'thorough'
  | 'verythorough'
  | 'exhaustive';

/**
 * Result object for compression operation
 */
export interface CompressResult {
  /**
   * Whether the compression was successful
   */
  success: boolean;

  /**
   * Compressed ASTC data (without file header)
   * Only present if success is true
   */
  data?: Uint8Array;

  /**
   * Size of compressed data in bytes
   * Only present if success is true
   */
  size?: number;

  /**
   * Error message if compression failed
   * Only present if success is false
   */
  error?: string;
}

/**
 * Result object for decompression operation
 */
export interface DecompressResult {
  /**
   * Whether the decompression was successful
   */
  success: boolean;

  /**
   * Decompressed RGBA image data
   * Only present if success is true
   */
  data?: Uint8Array;

  /**
   * Width of decompressed image in pixels
   * Only present if success is true
   */
  width?: number;

  /**
   * Height of decompressed image in pixels
   * Only present if success is true
   */
  height?: number;

  /**
   * Error message if decompression failed
   * Only present if success is false
   */
  error?: string;
}

/**
 * ASTC Encoder Module Interface
 */
export interface ASTCModule {
  /**
   * Compress an RGBA image to ASTC format
   *
   * @param imageData - Input image data as Uint8Array or Uint8ClampedArray (RGBA format)
   * @param width - Image width in pixels
   * @param height - Image height in pixels
   * @param blockSize - ASTC block size (e.g., "6x6", "4x4x4")
   * @param quality - Quality preset for compression
   * @returns Compression result object
   *
   * @example
   * ```typescript
   * const canvas = document.createElement('canvas');
   * const ctx = canvas.getContext('2d');
   * const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
   *
   * const result = module.compressImage(
   *   imageData.data,
   *   canvas.width,
   *   canvas.height,
   *   '6x6',
   *   'medium'
   * );
   *
   * if (result.success) {
   *   console.log('Compressed size:', result.size);
   *   console.log('Compressed data:', result.data);
   * }
   * ```
   */
  compressImage(
    imageData: Uint8Array | Uint8ClampedArray,
    width: number,
    height: number,
    blockSize: BlockSize,
    quality: QualityPreset
  ): CompressResult;

  /**
   * Compress 3D volume RGBA data to ASTC.
   * Input layout: z-slices packed in sequence, each slice = width*height*4 bytes.
   */
  compressVolume(
    imageData: Uint8Array | Uint8ClampedArray,
    width: number,
    height: number,
    depth: number,
    blockSize: BlockSize,
    quality: QualityPreset
  ): CompressResult;

  /**
   * Decompress ASTC data to RGBA image
   *
   * @param astcData - Compressed ASTC data (without file header)
   * @param width - Image width in pixels
   * @param height - Image height in pixels
   * @param blockSize - ASTC block size (must match compression format)
   * @returns Decompression result object
   *
   * @example
   * ```typescript
   * const result = module.decompressImage(
   *   compressedData,
   *   512,
   *   512,
   *   '6x6'
   * );
   *
   * if (result.success) {
   *   const canvas = document.createElement('canvas');
   *   canvas.width = result.width;
   *   canvas.height = result.height;
   *   const ctx = canvas.getContext('2d');
   *   const imageData = new ImageData(
   *     new Uint8ClampedArray(result.data),
   *     result.width,
   *     result.height
   *   );
   *   ctx.putImageData(imageData, 0, 0);
   * }
   * ```
   */
  decompressImage(
    astcData: Uint8Array,
    width: number,
    height: number,
    blockSize: BlockSize
  ): DecompressResult;

  /**
   * Decompress 3D ASTC data to RGBA volume data.
   * Output layout: z-slices packed in sequence, each slice = width*height*4 bytes.
   */
  decompressVolume(
    astcData: Uint8Array,
    width: number,
    height: number,
    depth: number,
    blockSize: BlockSize
  ): DecompressResult;

  /**
   * Calculate the size of compressed data for given dimensions and block size
   *
   * @param width - Image width in pixels
   * @param height - Image height in pixels
   * @param blockSize - ASTC block size
   * @returns Size of compressed data in bytes, or 0 if invalid parameters
   *
   * @example
   * ```typescript
   * const compressedSize = module.getCompressedSize(512, 512, '6x6');
   * console.log('Expected compressed size:', compressedSize, 'bytes');
   * ```
   */
  getCompressedSize(
    width: number,
    height: number,
    blockSize: BlockSize
  ): number;

  /**
   * Get version information of the ASTC encoder
   *
   * @returns Version string
   *
   * @example
   * ```typescript
   * console.log(module.getVersion());
   * // Output: "ASTC Encoder WASM v1.0.0 (Based on astcenc 5.3.0)"
   * ```
   */
  getVersion(): string;
}

/**
 * ASTC file header structure (16 bytes)
 */
export interface ASTCFileHeader {
  /**
   * Magic number (should be 0x5CA1AB13)
   */
  magic: number;

  /**
   * Block dimension X (3-12)
   */
  blockX: number;

  /**
   * Block dimension Y (3-12)
   */
  blockY: number;

  /**
   * Block dimension Z (1-6, 1 for 2D images)
   */
  blockZ: number;

  /**
   * Image width in pixels
   */
  width: number;

  /**
   * Image height in pixels
   */
  height: number;

  /**
   * Image depth (1 for 2D images)
   */
  depth: number;

  /**
   * Block size string (e.g., "6x6" or "4x4x4")
   */
  blockSize: BlockSize;

  /**
   * Whether this is a 3D texture
   */
  is3D: boolean;
}

/**
 * Parse ASTC file header
 *
 * @param data - ArrayBuffer containing ASTC file data
 * @returns Parsed header information
 * @throws Error if magic number is invalid
 *
 * @example
 * ```typescript
 * const file = await fetch('texture.astc');
 * const buffer = await file.arrayBuffer();
 * const header = parseASTCHeader(buffer);
 * console.log(`Format: ${header.blockSize}, Size: ${header.width}x${header.height}`);
 * ```
 */
export declare function parseASTCHeader(data: ArrayBuffer): ASTCFileHeader;

/**
 * Create ASTC file header
 *
 * @param width - Image width
 * @param height - Image height
 * @param blockSize - Block size string
 * @returns 16-byte header as Uint8Array
 *
 * @example
 * ```typescript
 * const header = createASTCHeader(512, 512, '6x6');
 * const astcFile = new Uint8Array(header.length + compressedData.length);
 * astcFile.set(header, 0);
 * astcFile.set(compressedData, header.length);
 * ```
 */
export declare function createASTCHeader(
  width: number,
  height: number,
  blockSize: BlockSize
): Uint8Array;

/**
 * Calculate bits per pixel for a given block size
 *
 * @param blockSize - ASTC block size
 * @returns Bits per pixel
 *
 * @example
 * ```typescript
 * console.log(getBitsPerPixel('6x6')); // 3.56
 * console.log(getBitsPerPixel('4x4')); // 8.00
 * ```
 */
export declare function getBitsPerPixel(blockSize: BlockSize): number;

/**
 * Calculate compression ratio
 *
 * @param originalSize - Original uncompressed size in bytes
 * @param compressedSize - Compressed size in bytes
 * @returns Compression ratio as percentage (0-100)
 *
 * @example
 * ```typescript
 * const ratio = getCompressionRatio(1048576, 131072);
 * console.log(`Compression ratio: ${ratio.toFixed(2)}%`); // 12.50%
 * ```
 */
export declare function getCompressionRatio(
  originalSize: number,
  compressedSize: number
): number;

/**
 * Check if block size is 3D format
 *
 * @param blockSize - Block size string
 * @returns True if 3D format
 *
 * @example
 * ```typescript
 * console.log(is3DFormat('6x6')); // false
 * console.log(is3DFormat('4x4x4')); // true
 * ```
 */
export declare function is3DFormat(blockSize: string): boolean;

/**
 * Get all supported 2D block sizes
 *
 * @returns Array of 2D block size strings
 */
export declare function get2DBlockSizes(): BlockSize[];

/**
 * Get all supported 3D block sizes
 *
 * @returns Array of 3D block size strings
 */
export declare function get3DBlockSizes(): BlockSize[];

/**
 * Factory function to create ASTC module instance
 *
 * @returns Promise that resolves to ASTC module instance
 *
 * @example
 * ```typescript
 * const module = await createASTCModule();
 * console.log(module.getVersion());
 * ```
 */
export default function createASTCModule(): Promise<ASTCModule>;

/**
 * Global declaration for browser usage (when loaded via script tag)
 */
declare global {
  /**
   * Global function to create ASTC module (available when loaded via script tag)
   *
   * @example
   * ```html
   * <script src="astcenc.js"></script>
   * <script>
   *   createASTCModule().then(module => {
   *     console.log(module.getVersion());
   *   });
   * </script>
   * ```
   */
  function createASTCModule(): Promise<ASTCModule>;
}
