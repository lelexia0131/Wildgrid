import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// The exporter reads its binary Blob through FileReader. Node provides Blob natively.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};

export async function exportGlb(object) {
  return new Uint8Array(await new GLTFExporter().parseAsync(object, { binary: true }));
}
