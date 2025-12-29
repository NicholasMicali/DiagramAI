
# Prompt-to-Diagram MVP – Implementation Plan (Client-Side Only)

## 0. High-Level Overview

We are building a **pure client-side** Vite + React + Tailwind + shadcn UI app that:

* Lets the user:

  * Paste an **OpenAI API key**.
  * Type a **natural language prompt** describing a diagram.
  * Optionally select a **diagram type** from a dropdown (`auto`, `mermaid`, `plantuml`, `graphviz`, `d2`, etc.).
* Uses **LangGraph** (running locally in the browser) to:

  * Call OpenAI with the user’s key.
  * Return a JSON payload:

    ```ts
    {
      diagram_type: string;   // Kroki diagram type key, e.g. "mermaid"
      diagram_source: string; // DSL code
      description: string;    // short explanation
    }
    ```
* Uses **Kroki** for *all* diagram rendering:

  * Encodes `diagram_source` with deflate + base64 into a URL-safe string.
  * Renders the diagram via `<img src="https://kroki.io/{diagram_type}/svg/{encoded}">`.
* Displays:

  * The **diagram image**.
  * The **diagram code** in a text editor.
* Allows:

  * Editing diagram code locally.
  * Re-rendering from edited code (no extra LLM calls).
* No backend, no storage, no persistence. Refresh = fresh session.

Use this plan as the blueprint for implementing everything inside the existing Vite+React+Tailwind+shadcn project.

---

## 1. Dependencies & Setup

### 1.1 NPM Packages

Install the following packages:

```bash
npm install @langchain/langgraph @langchain/openai pako base64-js
```

Notes for Cursor:

* `@langchain/langgraph` – LangGraph JS implementation.
* `@langchain/openai` – OpenAI client for JS.
* `pako` – zlib/deflate in JS, used to compress diagram text for Kroki.
* `base64-js` – helper for encoding `Uint8Array` into base64.

Tailwind + shadcn are already set up; reuse the existing design system.

---

## 2. LangGraph: Local Graph Execution

We will follow the **Local Graph Execution** pattern from the latest LangGraph JS docs.

### 2.1 Graph file: `src/graph.ts`

Use the documentation style as a reference and adapt it for our diagram-generation use case.

**Example from docs (for Cursor to see the pattern):**

```ts
// graph.ts - Define your graph
import { MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";

const mockLlm = (state: typeof MessagesAnnotation.State) => {
  return { messages: [{ role: "ai", content: "hello world" }] };
};

export const graph = new StateGraph(MessagesAnnotation)
  .addNode("mock_llm", mockLlm)
  .addEdge(START, "mock_llm")
  .addEdge("mock_llm", END)
  .compile();

// App.tsx - Use in React
import { graph } from "./graph";

export default function App() {
  const handleSubmit = async (message: string) => {
    const result = await graph.invoke({ 
      messages: [{ role: "user", content: message }] 
    });
    console.log(result);
  };

  return (
    <div>
      <button onClick={() => handleSubmit("hi!")}>Send</button>
    </div>
  );
}
```

### 2.2 Our Graph Design

Instead of `MessagesAnnotation`, we’ll create a custom state type that includes:

* `prompt: string`
* `selectedFormat: string`
* `diagram_type: string | null`
* `diagram_source: string | null`
* `description: string | null`

We will have **one main node**: `generate_diagram`, which:

1. Builds a prompt for OpenAI.
2. Calls `ChatOpenAI` with the user’s API key.
3. Expects **JSON-only output** with fields:

   * `diagram_type`
   * `diagram_source`
   * `description`
4. Parses JSON and writes results into state.

Pseudo-implementation:

```ts
// src/graph.ts
import { StateGraph, START, END } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";

// Define TypeScript interface for state instead of Annotations for simplicity
export interface DiagramState {
  prompt: string;
  selectedFormat: string; // "auto" or a Kroki type like "mermaid"
  diagram_type?: string | null;
  diagram_source?: string | null;
  description?: string | null;
}

// Node function
async function generateDiagramNode(state: DiagramState, config: { openaiApiKey: string }) {
  const { prompt, selectedFormat } = state;

  const model = new ChatOpenAI({
    apiKey: config.openaiApiKey,
    model: "gpt-4.1", // or the preferred model
    temperature: 0.1,
  });

  const systemPrompt = `
You are a diagram code generator.
The user will describe a diagram they want.
You must output a JSON object with fields:
  "diagram_type", "diagram_source", "description".

- "diagram_type" MUST be a valid Kroki diagram type string, e.g.:
  "mermaid", "plantuml", "graphviz", "d2", "erd", "nomnoml", etc.
- "diagram_source" MUST be valid code in that language.
- "description" is a one-line explanation for a human.

If selected_format is "auto", choose the best diagram type based on the description.
If selected_format is NOT "auto", you MUST use that exact value for "diagram_type" and output code in that syntax.

Return ONLY JSON. No markdown, no backticks, no explanations.
  `.trim();

  const userPrompt = `
Selected format: ${selectedFormat}
User description:
${prompt}
  `.trim();

  const response = await model.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  const raw = typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    // Fallback: try to extract JSON from text using a simple hack if needed
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Failed to parse LLM JSON response");
    }
    parsed = JSON.parse(match[0]);
  }

  const { diagram_type, diagram_source, description } = parsed;

  return {
    ...state,
    diagram_type,
    diagram_source,
    description,
  };
}

export const graph = new StateGraph<DiagramState>({
  channels: {
    // minimal explicit channels not required in JS; just use plain state
  },
})
  .addNode("generate_diagram", generateDiagramNode)
  .addEdge(START, "generate_diagram")
  .addEdge("generate_diagram", END)
  .compile();
```

> Cursor: adjust types and StateGraph generic usage as needed according to the exact `@langchain/langgraph` API; the key idea is:
>
> * graph state is `DiagramState`
> * single node `generateDiagramNode` uses `ChatOpenAI` and returns updated state.
> * `graph.invoke` gets `{ prompt, selectedFormat }` plus `configurable: { openaiApiKey }`.

---

## 3. Kroki Encoding Helper

Kroki requires diagrams to be encoded as **deflate + base64** (URL-safe) when using the GET URL format:

`https://kroki.io/{diagram_type}/{output_format}/{encoded_diagram}`

We will always use `output_format = "svg"`.

### 3.1 Helper Module: `src/kroki.ts`

Implement:

```ts
// src/kroki.ts
import pako from "pako";
import base64js from "base64-js";

/**
 * Encode diagram source code into Kroki URL-safe base64 string:
 * 1. UTF-8 encode the string
 * 2. Deflate (zlib) compress
 * 3. Convert to base64
 * 4. Make it URL-safe by replacing + and / and trimming =
 */
export function encodeDiagramForKroki(source: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(source); // Uint8Array

  const deflated = pako.deflate(data, { level: 9 }); // Uint8Array

  // base64-js expects Uint8Array
  const base64 = base64js.fromByteArray(deflated);

  // URL-safe base64 (Kroki style)
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Build the Kroki URL for an SVG diagram.
 * diagramType must be a Kroki diagram type, e.g. "mermaid", "graphviz", "plantuml", etc.
 */
export function getKrokiUrl(diagramType: string, source: string): string {
  const encoded = encodeDiagramForKroki(source);
  return `https://kroki.io/${diagramType}/svg/${encoded}`;
}
```

---

## 4. React UI Structure

Use shadcn components where convenient, but keep it simple.

### 4.1 Layout Components

Create a main page component, e.g. `src/App.tsx`:

* High-level layout:

  * A centered column: header + content.
  * Content split into:

    * **Left**: controls and prompt input.
    * **Right**: diagram preview and code editor.

Structure (rough):

```tsx
// src/App.tsx
import React, { useState } from "react";
import { graph } from "./graph";
import { getKrokiUrl } from "./kroki";

function App() {
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("");
  const [selectedFormat, setSelectedFormat] = useState<"auto" | string>("auto");

  const [diagramType, setDiagramType] = useState<string | null>(null);
  const [diagramSource, setDiagramSource] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [krokiUrl, setKrokiUrl] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supportedFormats = [
    { value: "auto", label: "Auto-select" },
    { value: "mermaid", label: "Mermaid" },
    { value: "plantuml", label: "PlantUML" },
    { value: "graphviz", label: "Graphviz (DOT)" },
    { value: "d2", label: "D2" },
    // Optionally more Kroki types later
  ];

  const handleGenerate = async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (!apiKey) {
        throw new Error("Please provide your OpenAI API key.");
      }
      if (!prompt.trim()) {
        throw new Error("Please write a prompt for your diagram.");
      }

      const result = await graph.invoke(
        {
          prompt,
          selectedFormat,
        },
        {
          configurable: { openaiApiKey: apiKey },
        } as any
      );

      const dt = result.diagram_type || selectedFormat;
      const ds = result.diagram_source || "";

      if (!dt || !ds) {
        throw new Error("LLM did not return a diagram_type or diagram_source.");
      }

      setDiagramType(dt);
      setDiagramSource(ds);
      setDescription(result.description || "");

      const url = getKrokiUrl(dt, ds);
      setKrokiUrl(url);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRerenderFromCode = () => {
    setError(null);
    if (!diagramType || !diagramSource.trim()) {
      setError("No diagram to render. Generate one first.");
      return;
    }
    try {
      const url = getKrokiUrl(diagramType, diagramSource);
      setKrokiUrl(url);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to re-render diagram.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-6xl mx-auto py-8 px-4 space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Prompt-to-Diagram (MVP)</h1>
          <p className="text-sm text-muted-foreground">
            Paste your OpenAI API key, describe a diagram, and get instant diagrams rendered via Kroki.
          </p>
        </header>

        <main className="grid gap-6 md:grid-cols-2">
          {/* Left: Controls */}
          <section className="space-y-4">
            {/* API key input */}
            {/* Prompt textarea */}
            {/* Format dropdown */}
            {/* Generate button */}
          </section>

          {/* Right: Preview + Code editor */}
          <section className="space-y-4">
            {/* Description & error */}
            {/* Diagram preview (img) */}
            {/* Code editor + Re-render button */}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
```

Cursor should:

* Fill in the left section with:

  * API key input `<input type="password">`.
  * Prompt `<textarea>`.
  * Format `<select>` using `supportedFormats`.
  * “Generate diagram” button wired to `handleGenerate`.
* Fill in the right section with:

  * A description line.
  * Error message (if any).
  * `<img>` preview:

    ```tsx
    {krokiUrl && (
      <div className="border rounded-md overflow-hidden bg-white">
        <img src={krokiUrl} alt={description || "Generated diagram"} className="w-full h-auto" />
      </div>
    )}
    ```
  * Code editor:

    * For MVP, a simple `<textarea>` is enough.
    * Later can swap to shadcn + CodeMirror/Monaco.
  * “Re-render from code” button wired to `handleRerenderFromCode`.

### 4.2 Simple Inputs (shadcn optional)

Use shadcn components if convenient (`Input`, `Textarea`, `Select`, `Button`), but it’s fine if Cursor sticks with plain HTML + Tailwind.

Key details for Cursor:

* Don’t forget `value` + `onChange` wiring for controlled inputs.
* API key should not be persisted anywhere; it lives only in client state.

---

## 5. UX & Behavior Summary (for Cursor)

* On initial load:

  * Show empty fields.
  * `Generate` button disabled or just no-op if fields missing.

* When user clicks **Generate**:

  * Validate API key and prompt.
  * Set `isLoading = true`, show spinner or disable button.
  * Call `graph.invoke` with `{ prompt, selectedFormat }` and `configurable: { openaiApiKey: apiKey }`.
  * Parse result, update:

    * `diagramType` / `diagramSource` / `description`.
    * Compute `krokiUrl` via `getKrokiUrl`.

* On success:

  * Show description text.
  * Show `<img src={krokiUrl}>`.
  * Fill the editor with `diagramSource`.

* On error:

  * Show `error` text prominently (but keep any previous diagram visible).

* On **Re-render from code**:

  * Use current `diagramSource` and `diagramType`.
  * Recompute `krokiUrl` and update image.

* No persistence required:

  * If the page is refreshed, everything resets.

---

## 6. Things Cursor Should Handle Carefully

* **JSON parsing from LLM**:

  * The LLM might occasionally wrap JSON in ``` fences.
  * Implement a small fallback: find the first `{` and last `}` and parse that substring if direct `JSON.parse` fails.
* **Supported formats**:

  * Hard-limit `diagram_type` to your `supportedFormats` list.
  * If the LLM chooses an unsupported type, fallback to `"mermaid"` and just use the returned code (or show an error).
* **Encoding**:

  * Ensure `encodeDiagramForKroki` uses `TextEncoder` → `pako.deflate` → `base64-js`.
  * Remove trailing `=` in base64 and replace `+` → `-`, `/` → `_` for URL safety.
* **Security**:

  * Never send the OpenAI key anywhere except directly from the browser to OpenAI via `@langchain/openai`.
  * Do not log the API key.
* **TypeScript**:

  * Use proper typings for `DiagramState`, result object, etc.
  * It’s okay to use `as any` in the `graph.invoke` config if types are awkward, but keep the state strong-typed.

---

## 7. Stretch (Only If Time Allows, Not Required for MVP)

Cursor should ignore this unless you explicitly ask:

* Swap the `<textarea>` for a proper code editor (Monaco, CodeMirror).
* Add presets (buttons like “Login Flow”, “Microservice Architecture”) that populate example prompts.
* Add a small “Copy Code” button.
* Add basic theming or examples of more diagram types (ERD, C4, etc.).
