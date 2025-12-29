import pako from "pako";
import { fromByteArray } from "base64-js";

/**
 * Encode diagram source code into Kroki URL-safe base64 string:
 * 1. UTF-8 encode the string
 * 2. Deflate (zlib) compress
 * 3. Convert to base64
 * 4. Make it URL-safe by replacing + and / and trimming =
 */
export function encodeDiagramForKroki(source) {
  if (source === undefined || source === null) {
    throw new Error("Diagram source cannot be undefined or null");
  }
  
  // Ensure source is a string
  const sourceString = typeof source === "string" ? source : String(source);
  
  if (sourceString.length === 0) {
    throw new Error("Diagram source cannot be empty");
  }
  
  const encoder = new TextEncoder();
  const data = encoder.encode(sourceString); // Uint8Array

  const deflated = pako.deflate(data, { level: 9 }); // Uint8Array

  // base64-js exports fromByteArray
  const base64 = fromByteArray(deflated);

  // URL-safe base64 (Kroki style)
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Build the Kroki URL for an SVG diagram.
 * diagramType must be a Kroki diagram type, e.g. "mermaid", "graphviz", "plantuml", etc.
 */
export function getKrokiUrl(diagramType, source) {
  const encoded = encodeDiagramForKroki(source);
  return `https://kroki.io/${diagramType}/svg/${encoded}`;
}
