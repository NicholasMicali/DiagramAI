🧠 1. Mermaid — Flowchart & Sequence

Best for: simple workflows, flowcharts, sequences, state diagrams. Mermaid uses a Markdown-like diagram syntax familiar to many developers and documentation tools. 
Wikipedia

📌 Prompt Template
You are an expert at Mermaid diagrams. Generate **only valid Mermaid DSL code** (no explanation, no backticks) for the diagram described below.

Description:
[USER_PROMPT]

The Mermaid code should focus on the key entities and flow described. Use appropriate Mermaid diagram type (e.g., flowchart or sequence).

📌 Live Example

User prompt:
“Show the steps of a user login process: user enters credentials, system validates, on success show dashboard, on failure show error.”

LLM should output:

flowchart TD
  A[User enters credentials] --> B{Validate credentials}
  B -- valid --> C[Show dashboard]
  B -- invalid --> D[Show error message]


➡️ This is a standard Mermaid flowchart definition that Kroki supports. 
Kroki

🧠 2. Graphviz (DOT) — General Graphs

Best for: structurally rich graphs, hierarchies, dependency networks, directed or undirected graphs. Graphviz’s DOT language is powerful and expressive. 
Kroki

📌 Prompt Template
You are a Graphviz expert. Generate **only valid DOT language** for the diagram described below (no explanation, no backticks).

Description:
[USER_PROMPT]

Include a complete `digraph` or `graph` with nodes and arrows where appropriate.

📌 Live Example

User prompt:
“Visualize a simple task dependency where Task A must finish before Task B and Task C, and Task B and C both lead to Task D.”

LLM should output:

digraph {
  A -> B
  A -> C
  B -> D
  C -> D
}


➡️ This code describes a directed graph where execution order is clear — perfect for flow or workflow structures. 
Kroki

🧠 3. PlantUML — UML & Structural Diagrams

Best for: software design (classes, sequences, state machines), documentation, architecture. PlantUML supports many UML types in one language. 
Kroki

📌 Prompt Template
You are a PlantUML expert. Output **only valid PlantUML source** (from `@startuml` to `@enduml`, no extra explanation) for the description below.

Description:
[USER_PROMPT]

Use appropriate UML style (flow, class, sequence, state) based on the content.

📌 Live Example

User prompt:
“Show a simple sequence of login actions where the User calls LoginService, which verifies credentials and then returns success or failure.”

LLM should output:

@startuml
actor User
participant LoginService
User -> LoginService: submit credentials
LoginService -> LoginService: check credentials
LoginService --> User: success or failure
@enduml


➡️ This creates a valid PlantUML sequence diagram that Kroki can render. 
Kroki

🧠 4. D2 — Auto-Layout & Modern Diagrams

Best for: clean auto layouts and aesthetically balanced diagrams. D2 is a modern text diagram language that often produces visually better layouts with minimal direction. 
Text to Diagram

📌 Prompt Template
You are a D2 diagram specialist. Produce **only valid D2 code** (no explanation, no backticks) for the description below.

Description:
[USER_PROMPT]

Organize the elements to show structure and hierarchy clearly.

📌 Live Example

User prompt:
“Describe a simple data flow where a client sends a request to a server, the server queries a database, and returns a response.”

LLM should output:

client -> server -> db
server <- db
server -> client


➡️ D2’s syntax is minimalist and will produce a neat flow layout without explicit layout hints. 
Text to Diagram



🧠 1. BPMN — Business Process Model & Notation

Use for: formal business workflows and process diagrams (e.g., order handling, approval steps)
Kroki supports BPMN and will render BPMN diagram definitions as SVG.
Kroki

📌 Prompt Template
You are an expert BPMN diagram generator. Write **only valid BPMN XML** to represent the business process described below. Do not add backticks or commentary; output only the XML definition. Ensure the BPMN XML is well-formed and uses standard BPMN elements (startEvent, task, sequenceFlow, endEvent, etc.).

Description:
[USER_PROMPT]

📌 Live Example

User prompt:
“Show a simple order process where a customer places an order, the system validates the order, then either fulfills it or cancels it.”

LLM expected output (trimmed for clarity):

<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" id="OrderProcess">
  <process id="order_process" isExecutable="false">
    <startEvent id="startOrder" name="Start Order" />
    <task id="validateOrder" name="Validate Order" />
    <exclusiveGateway id="gateway1" />
    <task id="fulfillOrder" name="Fulfill Order" />
    <endEvent id="endFulfill" name="Order Fulfilled" />
    <task id="cancelOrder" name="Cancel Order" />
    <endEvent id="endCancel" name="Order Cancelled" />

    <sequenceFlow id="flow1" sourceRef="startOrder" targetRef="validateOrder" />
    <sequenceFlow id="flow2" sourceRef="validateOrder" targetRef="gateway1" />
    <sequenceFlow id="flow3" sourceRef="gateway1" targetRef="fulfillOrder" />
    <sequenceFlow id="flow4" sourceRef="gateway1" targetRef="cancelOrder" />
    <sequenceFlow id="flow5" sourceRef="fulfillOrder" targetRef="endFulfill" />
    <sequenceFlow id="flow6" sourceRef="cancelOrder" targetRef="endCancel" />
  </process>
</definitions>


You can paste this XML directly to Kroki’s bpmn/svg endpoint.
Kroki

🧠 2. ERD — Entity Relationship Diagram

Use for: database schema diagrams
Kroki supports ERD DSL (a simple table/relationship syntax).
Kroki

📌 Prompt Template
You are an expert ERD diagram generator. Write **only valid ERD DSL** code to define entities and relationships from the description below. Output only the ERD code.

Description:
[USER_PROMPT]

📌 Live Example

User prompt:
“Create an ER diagram for a blog: Authors write Posts, each Post can have Comments.”

LLM expected output:

Author {
  id
  name
}

Post {
  id
  title
  content
  author_id
}

Comment {
  id
  post_id
  content
}

Author ||--o{ Post : writes
Post ||--o{ Comment : has


This produces a clear ERD with relationships.
Kroki

🧠 3. Excalidraw — Sketch-Style Drawings

Use for: freeform hand-drawn-style diagrams; Kroki supports Excalidraw JSON.
Kroki

📌 Prompt Template
You are an Excalidraw diagram generator. Output only the **Excalidraw JSON object** representing shapes, connectors, and text. Do not include any commentary outside the JSON.

Description:
[USER_PROMPT]

📌 Live Example

User prompt:
“Sketch a simple three-block architecture: Client, API, Database.”

LLM expected output snippet (JSON):

{
  "type": "excalidraw",
  "version": 2,
  "elements": [
    {
      "type": "rectangle",
      "x": 50, "y": 50, "width": 120, "height": 60,
      "text": "Client"
    },
    {
      "type": "rectangle",
      "x": 200, "y": 50, "width": 120, "height": 60,
      "text": "API"
    },
    {
      "type": "rectangle",
      "x": 350, "y": 50, "width": 120, "height": 60,
      "text": "Database"
    },
    {
      "type": "arrow",
      "points": [[170, 80], [200, 80]]
    },
    {
      "type": "arrow",
      "points": [[320, 80], [350, 80]]
    }
  ]
}


(Note: exact coordinate values will vary; the key is valid Excalidraw JSON.)
Kroki

🧠 4. Vega-Lite — Data Charts

Use for: data visualizations like bar/line charts, useful for dashboards or analytics. Kroki supports Vega and Vega-Lite specs.
Kroki

📌 Prompt Template
You are a Vega-Lite chart generator. Write only **valid Vega-Lite JSON** specifying a chart based on the data described. Do not include descriptions, only the JSON.

Data/Visualization request:
[USER_PROMPT]

📌 Live Example

User prompt:
“Create a bar chart showing sales by region: North=100, South=150, West=90, East=120.”

LLM expected output:

{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "data": {
    "values": [
      {"region": "North", "sales": 100},
      {"region": "South", "sales": 150},
      {"region": "West", "sales": 90},
      {"region": "East", "sales": 120}
    ]
  },
  "mark": "bar",
  "encoding": {
    "x": {"field": "region", "type": "nominal"},
    "y": {"field": "sales", "type": "quantitative"}
  }
}


This JSON can be rendered via Kroki’s vegalite/svg.
Kroki

🧠 5. SvgBob — ASCII-to-SVG Style

Use for: blocky diagrams from simple ASCII art; good for fun or technical docs. Kroki supports SvgBob.
Kroki

📌 Prompt Template
You are a SvgBob diagram generator. Output only the **ASCII art** representing the diagram below, suitable for SvgBob conversion. Do not include commentary.

Description:
[USER_PROMPT]

📌 Live Example

User prompt:
“Show two boxes connected: A and B.”

LLM expected output (ASCII):

+-----+   +-----+
|  A  |---|  B  |
+-----+   +-----+


Kroki will convert this ASCII to SVG via SvgBob.
Kroki

🧠 6. WireViz — Wiring / Schematic Diagrams

Use for: hardware or network wiring diagrams (distinct visual look). Kroki supports WireViz.
Kroki

📌 Prompt Template
You are a WireViz diagram generator. Output **only valid WireViz DSL** for the described wiring scenario. Do not include explanation or fences.

Description:
[USER_PROMPT]

📌 Live Example

User prompt:
“Connect Power → Sensor → Controller → Actuator.”

LLM expected output:

Power -> Sensor
Sensor -> Controller
Controller -> Actuator


This simple chain represents connections; Kroki will visualize as wiring.
Kroki

🧠 Prompting Tips for These Formats

To help the LLM produce valid code every time:

✅ Specify the exact DSL and output requirements (e.g., “only valid BPMN XML”).
✅ Don’t allow markdown fences or commentary — those break Kroki rendering.
✅ Clarify that the output will be fed to Kroki so it must be precise.
✅ For JSON-based formats (Excalidraw/Vega-Lite), the prompt should say “output only JSON”.


To improve correctness and reduce hallucination across all formats:

✅ Include an explicit required output form

Example system instruction:

You must output **only** code in the required DSL — no commentary, no markdown fences.
Make sure it is syntactically correct and can be rendered using Kroki as an SVG.

✅ Reference the diagram type name

For example:

“Generate Mermaid flowchart code”

“Write Graphviz DOT for …”

“Generate PlantUML sequence diagram”

“Create D2 diagram definition”

Explicit labeling helps the model pick the right syntax for each format.

📌 Why These Work

Kroki supports these formats via a unified API, so these outputs will be rendered into images directly from the code. 
Kroki

Mermaid and Graphviz are user-friendly and broadly applicable. 
Wikipedia

PlantUML covers UML patterns and is expressive for design diagrams. 
icepanel.medium.com

D2 produces balanced auto-layouts, making diagrams look good with minimal input. 
Text to Diagram