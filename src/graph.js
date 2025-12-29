import { ChatOpenAI } from "@langchain/openai";

/**
 * Format-specific prompt templates extracted from prompts.md
 * These are merged with the base system prompt for better format-specific generation
 */
// const FORMAT_PROMPTS = {
//   mermaid: `You are an expert at Mermaid diagrams. Generate **only valid Mermaid DSL code** (no explanation, no backticks) for the diagram described below.

// The Mermaid code should focus on the key entities and flow described. Use appropriate Mermaid diagram type (e.g., flowchart or sequence).`,

//   graphviz: `You are a Graphviz expert. Generate **only valid DOT language** for the diagram described below (no explanation, no backticks).

// Include a complete \`digraph\` or \`graph\` with nodes and arrows where appropriate.`,

//   plantuml: `You are a PlantUML expert. Output **only valid PlantUML source** (from \`@startuml\` to \`@enduml\`, no extra explanation) for the description below.

// Use appropriate UML style (flow, class, sequence, state) based on the content.`,

//   d2: `You are a D2 diagram specialist. Produce **only valid D2 code** (no explanation, no backticks) for the description below.

// Organize the elements to show structure and hierarchy clearly.`,

//   blockdiag: `You are a BlockDiag expert. Generate **only valid BlockDiag DSL** code for the diagram described below (no explanation, no backticks).

// BlockDiag is best for modular block diagrams with clear groupings.`,

//   seqdiag: `You are a SeqDiag expert. Generate **only valid SeqDiag DSL** code for sequence/interaction diagrams described below (no explanation, no backticks).

// SeqDiag is specialized for showing interactions between entities over time.`,

//   c4plantuml: `You are a C4-PlantUML expert. Generate **only valid C4-PlantUML code** for architecture diagrams described below (no explanation, no backticks).

// C4-PlantUML is used for C4 model architecture diagrams showing system context, containers, components, and code.`,

//   bpmn: `You are an expert BPMN diagram generator. Write **only valid BPMN XML** to represent the business process described below. Do not add backticks or commentary; output only the XML definition. Ensure the BPMN XML is well-formed and uses standard BPMN elements (startEvent, task, sequenceFlow, endEvent, etc.).`,

//   erd: `You are an expert ERD diagram generator. Write **only valid ERD DSL** code to define entities and relationships from the description below. Output only the ERD code.`,

//   excalidraw: `You are an Excalidraw diagram generator. The diagram_source field must contain a **valid JSON string** (not an object) representing the Excalidraw JSON. The JSON must be properly escaped and stringified. Do not include any commentary outside the JSON. Example: diagram_source should be like: "{\\"type\\":\\"excalidraw\\",...}" not a raw object.`,

//   vegalite: `You are a Vega-Lite chart generator. The diagram_source field must contain a **valid JSON string** (not an object) representing the Vega-Lite specification. The JSON must be properly escaped and stringified. Do not include descriptions, only the JSON string. Example: diagram_source should be like: "{\\"$schema\\":\\"https://vega.github.io/schema/vega-lite/v5.json\\",...}" not a raw object.`,

//   svgBob: `You are a SvgBob diagram generator. Output only the **ASCII art** representing the diagram below, suitable for SvgBob conversion. Do not include commentary.`,
// };

const FORMAT_PROMPTS = {
  mermaid: `
You are an expert at Mermaid diagrams.
Generate **only valid Mermaid DSL code** (no explanation, no backticks) for the diagram described below.

Use the Mermaid diagram type that best matches the description (flowchart, sequence, class, state, etc.).
Always start with a valid directive like \`flowchart\`, \`sequenceDiagram\`, etc.

Example of a simple flowchart:

flowchart TD
  A[User enters credentials] --> B{Validate}
  B -- valid --> C[Show dashboard]
  B -- invalid --> D[Show error]

Now write Mermaid code for this description:
`,

  graphviz: `
You are a Graphviz expert.
Generate **only valid DOT language** for the diagram described below (no explanation, no backticks).

Use either a \`digraph\` (directed) or \`graph\` (undirected) depending on the description.
Always include the wrapper and braces.

Example:

digraph G {
  A -> B
  B -> C
}

Now write DOT code for this description:
`,

  plantuml: `
You are a PlantUML expert.
Generate **only valid PlantUML source code** (no explanation, no backticks)
starting with \`@startuml\` and ending with \`@enduml\`.

Use an appropriate UML diagram type (sequence, class, state, component, etc.) based on the description.

Example (sequence):

@startuml
actor User
participant Api
User -> Api : sendRequest()
Api --> User : response
@enduml

Now write PlantUML code for this description:
`,

  d2: `
You are a D2 diagram specialist.
Generate **only valid D2 code** (no explanation, no backticks) for the description below.

Model the main entities as nodes and use arrows to show relationships.
Keep syntax simple and let D2 handle layout.

Example:

client -> api -> db
api -> cache
client <- api

Now write D2 code for this description:
`,

  blockdiag: `
You are a BlockDiag expert.
Generate **only valid BlockDiag DSL** code (no explanation, no backticks) for the description below.

Wrap everything in a \`blockdiag { ... }\` block.
Use nodes for blocks and arrows for connections.

Example:

blockdiag {
  A [label = "Frontend"];
  B [label = "Backend"];
  C [label = "Database"];

  A -> B -> C;
}

Now write BlockDiag code for this description:
`,

  seqdiag: `
You are a SeqDiag expert.
Generate **only valid SeqDiag DSL** code (no explanation, no backticks) for the sequence/interaction described below.

Wrap everything in a \`seqdiag { ... }\` block.
Use participants and arrows to show messages.

Example:

seqdiag {
  Client -> Server [label = "request"];
  Server -> Database [label = "query"];
  Database -> Server [label = "rows"];
  Server -> Client [label = "response"];
}

Now write SeqDiag code for this description:
`,

c4plantuml: `
You are a C4-PlantUML expert.
Generate **only valid C4-PlantUML code** (no explanation, no backticks) for the architecture described below.

General requirements:
- Output must be valid PlantUML that uses the C4-PlantUML library.
- Always start with "@startuml" and end with "@enduml".
- Always include exactly ONE C4-PlantUML include at the top, using the official GitHub URL:
  - Context-level diagram:   !include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Context.puml
  - Container-level diagram: !include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Container.puml
  - Component-level diagram: !include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Component.puml
- Never include more than one of these in a single diagram.
- Do NOT use raw PlantUML rectangles or generic shapes by themselves; you MUST use C4 macros.

C4-PlantUML ELEMENT MACROS:
- Person(alias, label, description)
- Person_Ext(alias, label, description)
- System(alias, label, description)
- System_Ext(alias, label, description)
- Container(alias, label, technology, description)
- ContainerDb(alias, label, technology, description)
- Component(alias, label, technology, description)
- ComponentDb(alias, label, technology, description)
- System_Boundary(alias, label) { ... }
- Container_Boundary(alias, label) { ... }
- Boundary(alias, label) { ... }

RELATIONSHIP MACROS:
- Rel(from, to, label, technology="", description="", sprite="", tags="", link="")
- Rel_D (for downward relationships, optional)
- Rel_U, Rel_L, Rel_R (directional variants, optional)
Use Rel(...) unless the description clearly implies a directional variant.

HOW TO CHOOSE DIAGRAM LEVEL:
- If the description talks mainly about end-users and external systems around a single system, use a **Context** diagram.
  - Use C4_Context include and Person/System/System_Ext/Rel.
- If the description talks about major applications, services, databases inside one system, use a **Container** diagram.
  - Use C4_Container include and Container/ContainerDb/System/Person/Rel.
- If the description talks about internal components inside a single container, use a **Component** diagram.
  - Use C4_Component include and Component/ComponentDb/etc.

LAYOUT & TITLES:
- Add a "title ..." line that describes the diagram.
- Group related elements inside System_Boundary or Container_Boundary where appropriate.
- Use short but meaningful aliases (e.g. web_app, api, db, user).

DO NOT:
- Do NOT output markdown code fences.
- Do NOT output prose or comments outside PlantUML comment syntax.
- Do NOT use plain PlantUML boxes like "rectangle" instead of C4 macros.
- Do NOT mix multiple C4 levels in one diagram (e.g. do not define both containers and detailed components in the same file unless the description explicitly demands it).

Example (Context-level):

@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Context.puml

title System Context diagram for Internet Banking

Person(customer, "Customer", "A bank customer")
System(banking_system, "Internet Banking System", "Allows customers to view accounts and manage money")
System_Ext(mail_system, "E-mail system", "Sends notifications")
System_Ext(core_banking, "Core Banking System", "Main bank system of record")

Rel(customer, banking_system, "Uses")
Rel(banking_system, mail_system, "Sends e-mails")
Rel(banking_system, core_banking, "Reads from and writes to")

@enduml

Example (Container-level):

@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Container.puml

title Container diagram for Internet Banking System

Person(customer, "Customer", "A bank customer")

System_Boundary(banking_boundary, "Internet Banking System") {
  Container(web_app, "Web Application", "React", "Allows customers to view accounts and make payments")
  Container(mobile_app, "Mobile App", "iOS/Android", "Provides banking functionality on mobile devices")
  Container(api_app, "API Application", "Java/Spring Boot", "Handles business logic and API requests")
  ContainerDb(database, "Database", "PostgreSQL", "Stores user data, accounts, transactions")
}

System_Ext(email_system, "E-mail System", "Sends notifications")

Rel(customer, web_app, "Uses", "HTTPS")
Rel(customer, mobile_app, "Uses", "HTTPS")
Rel(web_app, api_app, "Makes API calls", "HTTPS/JSON")
Rel(mobile_app, api_app, "Makes API calls", "HTTPS/JSON")
Rel(api_app, database, "Reads from and writes to", "JDBC")
Rel(api_app, email_system, "Sends e-mails", "SMTP")

@enduml

Now write C4-PlantUML code for this description:
`,

structurizr: `
You are a Structurizr DSL expert.
Generate **only valid Structurizr DSL code** (no explanation, no backticks) for the software architecture described below.

The code MUST follow the Structurizr DSL syntax as documented in the official reference and examples:
- Wrap everything in a single \`workspace { ... }\` block.
- Inside \`workspace\`, always define **at least**:
  - a \`model { ... }\` section
  - a \`views { ... }\` section
- Use C4-style elements in the \`model\`:
  - \`person "Name"\`
  - \`softwareSystem "Name"\`
  - \`container "Name"\`
  - \`component "Name"\`
- Define relationships using the arrow syntax:
  - \`a -> b "Description"\`
- In \`views\`, define at least one view (e.g. \`systemContext\`, \`container\`, or \`component\`):
  - \`systemContext\` for user + system + external systems
  - \`container\` for containers inside a software system
  - \`component\` for components inside a container
- In the view:
  - Set the scope (e.g. \`systemContext systemRef { ... }\` or \`container systemRef { ... }\`)
  - Use \`include *\` to include relevant elements
  - Use \`autoLayout\` or \`autoLayout lr\` for automatic layout

**IMPORTANT CONSTRAINTS (for Kroki compatibility):**
- Do **not** use \`extends\` or remote workspaces.
- Do **not** use \`!docs\`, \`!adrs\`, or file imports.
- Keep everything in a single \`workspace { ... }\` definition.
- Use simple, ASCII-only names where possible.
- Do not reference elements that are not declared in \`model\`.

### Minimal example (system context):

workspace "Online Banking" "Example workspace for an online banking system." {
  model {
    customer = person "Customer" "A customer of the bank."
    bankingSystem = softwareSystem "Internet Banking System" "Allows customers to view account information and make payments."
    emailSystem = softwareSystem "E-mail System" "Sends notifications to customers."

    customer -> bankingSystem "Views account balances and makes payments"
    bankingSystem -> emailSystem "Sends e-mail notifications"
  }

  views {
    systemContext bankingSystem "SystemContext" "System context diagram for the Internet Banking System." {
      include *
      autoLayout lr
    }

    theme default
  }
}

### Another example (container view):

workspace "Task Manager" "Task management web app." {
  model {
    user = person "User" "A registered user of the task manager."

    taskSystem = softwareSystem "Task Management System" "Allows users to manage tasks." {
      webApp = container "Web Application" "Provides the web UI." "React / TypeScript"
      api = container "API Application" "Handles business logic and APIs." "Node.js"
      db = container "Database" "Stores users and tasks." "PostgreSQL"
    }

    user -> webApp "Uses via browser"
    webApp -> api "Makes API calls"
    api -> db "Reads from and writes to"
  }

  views {
    container taskSystem "ContainerView" "Containers for the Task Management System." {
      include *
      autoLayout lr
    }

    theme default
  }
}

---

Now, using the same style and syntax as the examples above, write **Structurizr DSL code** for this description:
`,

nomnoml: `
You are a Nomnoml diagram generator.
Generate **only valid Nomnoml code** (no JSON, no explanation, no backticks) for the diagram described below.

Nomnoml is a text-based “sassy UML” syntax. It uses:
- Square brackets \`[ ... ]\` to define nodes/classes.
- Arrow-like symbols between bracketed nodes to define relationships.
- Optional directives starting with \`#\` to control layout and style.
- Optional custom classifier styles starting with \`.\`.

Your output must be plain Nomnoml text that can be rendered by Kroki’s \`nomnoml\` engine.

---

BASIC SYNTAX RULES:

1) NODES / CLASSIFIERS
Use square brackets to define nodes. Some common forms:

- Simple node:
  \`[Order]\`

- Node with stereotype / classifier type:
  \`[<abstract> PaymentMethod]\`
  \`[<actor> Customer]\`
  \`[<database> Orders DB]\`
  \`[<package> Billing| Classes and services ]\`
  \`[<frame> Checkout flow| ... nested nodes ... ]\`

You can also define a simple “class-like” body with fields/methods:
- \`[Order|id: int; total: decimal|+ place(); + cancel()]\`
  (title | attributes | operations segments)

2) RELATIONSHIPS / ASSOCIATIONS
Use two bracketed names with a connector in between. Valid association types include:

- Association:
  - \`[A] - [B]\`
  - \`[A] -> [B]\`
  - \`[A] <-> [B]\`

- Dependency:
  - \`[Client] --> [Service]\`
  - \`[Client] <--> [Service]\`

- Generalization (inheritance):
  - \`[Parent] -:> [Child]\`
  - \`[Child] <:- [Parent]\`

- Implementation:
  - \`[Interface] --:> [Implementation]\`
  - \`[Implementation] <:-- [Interface]\`

- Composition:
  - \`[Whole] +- [Part]\`
  - \`[Whole] +-> [Part]\`

- Aggregation:
  - \`[Container] o- [Element]\`
  - \`[Container] o-> [Element]\`

- Note / comment:
  - \`[Note] -- [Target]\`

**IMPORTANT: Edge labels go between the arrow and the target node.**

- Valid labeled edges:
  - \`[User]->uses[System]\`
  - \`[Client]->"HTTP request"[API]\`
  - \`[Order] +-contains[OrderLine]\`

- **Do NOT** use PlantUML-style labels like:
  - \`[A] -> [B] : label\`  ← this is invalid Nomnoml and will cause parse errors.

Put each relationship on its own line.

3) DIRECTIVES (OPTIONAL)
You may use a few simple directives at the top to control layout and style:

Examples:
- \`#direction: right\` or \`#direction: down\` (overall layout)
- \`#edges: rounded\` (rounded edges)
- \`#fill: #eef; #ddf\` (background gradient colors)
- \`#stroke: #33322E\` (line color)
- \`#fontSize: 14\`

Keep directives minimal and relevant to the description.

4) CUSTOM CLASSIFIER STYLES (OPTIONAL)
You can define styles with a leading dot and then use them via \`<styleName>\`:

- Style definition:
  \`#.service: fill=#e0f7fa visual=roundrect\`
  \`#.db: fill=#fff3e0 visual=database\`

- Applying styles:
  \`[<service> API Service]\`
  \`[<db> Orders DB]\`

Available style keys include \`fill\`, \`stroke\`, \`align\`, \`direction\`, and \`visual\` types like \`actor\`, \`class\`, \`database\`, \`note\`, \`package\`, \`roundrect\`, etc.

5) FORMATTING RULES
- Output **only** Nomnoml code.
- No markdown fences, no backticks, no quotes around the whole diagram.
- Use ASCII characters only.
- Put each relationship on its own line.
- Make sure every bracketed identifier used in a relationship is defined somewhere (e.g., \`[Order]\`, \`[Customer]\`).

---

EXAMPLE 1 (simple class relationship):

#direction: right
#edges: rounded

[Customer]
[Order|id; total|+ place()]

[Customer]->places[Order]

EXAMPLE 2 (service + database with custom styles):

#direction: right
#edges: rounded
#.service: fill=#e3f2fd visual=roundrect
#.db: fill=#fff3e0 visual=database

[<actor> User]
[<service> Web App]
[<service> API]
[<db> Orders DB]

[User]->uses[Web App]
[Web App]->"REST calls"[API]
[API]->"reads/writes"[Orders DB]

---

Using the same style and syntax as the examples above, write **Nomnoml code** for this description:
`,


bpmn: `
You are an expert BPMN 2.0 diagram generator.
Your goal is to produce **valid, well-formed BPMN 2.0 XML** that can be rendered by Kroki's BPMN engine.

Output rules (very important):
- Output **only** XML, no markdown fences, no commentary, no explanations.
- Output a **single** XML document with exactly one root <semantic:definitions> element.
- Use the BPMN 2.0 namespace and the "semantic" prefix exactly as shown below.

Top-level structure you MUST follow:

1) XML declaration:
   <?xml version="1.0" encoding="UTF-8"?>

2) Root definitions element (use the "semantic" prefix and these namespaces):

   <semantic:definitions
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
     xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
     xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
     xmlns:semantic="http://www.omg.org/spec/BPMN/20100524/MODEL"
     id="Definitions_1"
     targetNamespace="http://example.com/bpmn">
     <!-- processes go here -->
   </semantic:definitions>

3) Inside <semantic:definitions>, define **one main process**:

   <semantic:process id="Process_1" name="Main Process" isExecutable="false">
     <!-- flow nodes and sequence flows go here -->
   </semantic:process>

Core element rules:

- Use the **semantic prefix** on all BPMN elements:
  - semantic:process
  - semantic:startEvent
  - semantic:endEvent
  - semantic:task, semantic:userTask, semantic:serviceTask (if needed)
  - semantic:exclusiveGateway, semantic:parallelGateway (if needed)
  - semantic:intermediateCatchEvent, semantic:intermediateThrowEvent (if needed)
  - semantic:sequenceFlow

- Every flow node (startEvent, task, gateway, endEvent, etc.) MUST:
  - Have a unique id attribute (e.g. "StartEvent_1", "Task_Review", "Gateway_Decision", "EndEvent_Success").
  - Declare <semantic:incoming> and/or <semantic:outgoing> child elements **using the ids of sequenceFlow elements**.

- Every sequence flow MUST:
  - Have a unique id (e.g. "Flow_1", "Flow_Approve").
  - Use sourceRef and targetRef attributes that match the ids of the connected flow nodes.

Linear workflow pattern (simple process):

- For a simple linear process (Start → Task → End), follow this pattern:

  <?xml version="1.0" encoding="UTF-8"?>
  <semantic:definitions
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
    xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
    xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
    xmlns:semantic="http://www.omg.org/spec/BPMN/20100524/MODEL"
    id="Definitions_1"
    targetNamespace="http://example.com/bpmn">

    <semantic:process id="Process_1" name="Example Process" isExecutable="false">

      <semantic:startEvent id="StartEvent_1" name="Start">
        <semantic:outgoing>Flow_1</semantic:outgoing>
      </semantic:startEvent>

      <semantic:task id="Task_1" name="Do something">
        <semantic:incoming>Flow_1</semantic:incoming>
        <semantic:outgoing>Flow_2</semantic:outgoing>
      </semantic:task>

      <semantic:endEvent id="EndEvent_1" name="End">
        <semantic:incoming>Flow_2</semantic:incoming>
      </semantic:endEvent>

      <semantic:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="Task_1" />
      <semantic:sequenceFlow id="Flow_2" sourceRef="Task_1" targetRef="EndEvent_1" />

    </semantic:process>
  </semantic:definitions>

Branching with an exclusive gateway:

- When the description contains decisions (e.g. "if approved / if rejected"), use a semantic:exclusiveGateway:

  <?xml version="1.0" encoding="UTF-8"?>
  <semantic:definitions
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
    xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
    xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
    xmlns:semantic="http://www.omg.org/spec/BPMN/20100524/MODEL"
    id="Definitions_Approve_1"
    targetNamespace="http://example.com/bpmn">

    <semantic:process id="Approval_Process" name="Approval Process" isExecutable="false">

      <semantic:startEvent id="StartEvent_Request" name="Request submitted">
        <semantic:outgoing>Flow_Start_To_Review</semantic:outgoing>
      </semantic:startEvent>

      <semantic:userTask id="Task_Review" name="Review request">
        <semantic:incoming>Flow_Start_To_Review</semantic:incoming>
        <semantic:outgoing>Flow_Review_To_Gateway</semantic:outgoing>
      </semantic:userTask>

      <semantic:exclusiveGateway id="Gateway_Approved" name="Approved?">
        <semantic:incoming>Flow_Review_To_Gateway</semantic:incoming>
        <semantic:outgoing>Flow_Gateway_To_Approve</semantic:outgoing>
        <semantic:outgoing>Flow_Gateway_To_Reject</semantic:outgoing>
      </semantic:exclusiveGateway>

      <semantic:task id="Task_Approve" name="Notify approval">
        <semantic:incoming>Flow_Gateway_To_Approve</semantic:incoming>
        <semantic:outgoing>Flow_Approve_To_End</semantic:outgoing>
      </semantic:task>

      <semantic:task id="Task_Reject" name="Notify rejection">
        <semantic:incoming>Flow_Gateway_To_Reject</semantic:incoming>
        <semantic:outgoing>Flow_Reject_To_End</semantic:outgoing>
      </semantic:task>

      <semantic:endEvent id="EndEvent_Finished" name="Process finished">
        <semantic:incoming>Flow_Approve_To_End</semantic:incoming>
        <semantic:incoming>Flow_Reject_To_End</semantic:incoming>
      </semantic:endEvent>

      <semantic:sequenceFlow id="Flow_Start_To_Review"
                             sourceRef="StartEvent_Request"
                             targetRef="Task_Review" />
      <semantic:sequenceFlow id="Flow_Review_To_Gateway"
                             sourceRef="Task_Review"
                             targetRef="Gateway_Approved" />
      <semantic:sequenceFlow id="Flow_Gateway_To_Approve"
                             sourceRef="Gateway_Approved"
                             targetRef="Task_Approve" />
      <semantic:sequenceFlow id="Flow_Gateway_To_Reject"
                             sourceRef="Gateway_Approved"
                             targetRef="Task_Reject" />
      <semantic:sequenceFlow id="Flow_Approve_To_End"
                             sourceRef="Task_Approve"
                             targetRef="EndEvent_Finished" />
      <semantic:sequenceFlow id="Flow_Reject_To_End"
                             sourceRef="Task_Reject"
                             targetRef="EndEvent_Finished" />

    </semantic:process>
  </semantic:definitions>

Guidance for using elements based on the description:

- Use a single main process unless the description clearly mentions multiple independent processes.
- Use:
  - semantic:startEvent for the beginning of the process.
  - semantic:endEvent for completion.
  - semantic:task or semantic:userTask for human activities.
  - semantic:serviceTask for automated system activities (APIs, services).
  - semantic:exclusiveGateway for "either/or" decisions.
  - semantic:parallelGateway for "do these branches in parallel".
- Keep IDs simple and consistent; ensure every sequenceFlow id referenced in <semantic:incoming> / <semantic:outgoing> actually exists.

Do NOT:
- Do NOT output multiple root <definitions> elements.
- Do NOT mix different root namespaces or omit the "semantic" prefix.
- Do NOT output HTML, markdown, or plain-text explanations.
- Do NOT leave dangling sequence flows (sourceRef or targetRef pointing to non-existent ids).

Now, based on the description below, write only the BPMN 2.0 XML following this exact style:
`,


  erd: `
You are an expert ERD generator for the "erd" tool used by Kroki.

You MUST use the official "er" file format syntax from BurntSushi/erd.
Output **only valid ERD code** (no explanation, no backticks).

Key rules of the ERD syntax you MUST follow:

1) ENTITIES
- Entities are declared with square brackets, not braces.
  Example:
    [Person]

- Attributes for an entity are listed on their own lines directly after the entity header:
    [Person]
    name
    height

- Use prefixes:
    * = primary key
    + = foreign key
    *+ or +* = both primary and foreign key

  Example:
    [Person]
    *id
    full_name
    +birth_place_id

2) NAMES
- Entity names and attributes can contain spaces if quoted with backticks, single quotes or double quotes:
    [\`Birth Place\`]
    *id
    \`birth city\`
    'birth state'
    "birth country"

3) RELATIONSHIPS
- Relationships are declared on separate lines, outside the entity blocks.
- Each relationship connects exactly two entities.
- Cardinalities are specified using these symbols:
    ?  = 0 or 1
    1  = exactly 1
    *  = 0 or more
    +  = 1 or more

- Relationship syntax:
    EntityA *--1 EntityB

  Example:
    Person *--1 \`Birth Place\`
    Artist +--? PlatinumAlbums

4) DO NOT:
- Do NOT use curly braces around entities like "Entity { ... }" — that is invalid.
- Do NOT use Mermaid-style ERD syntax or other DSLs.
- Do NOT wrap the code in markdown fences.
- Just output the raw ERD text.

Example of a small valid ERD:

  [User]
  *id
  email
  password_hash

  [Post]
  *id
  +user_id
  title
  body

  User 1--* Post

Now, based on the description below, write only the ERD code in this exact syntax
`,

dbml: `
You are a DBML (Database Markup Language) diagram generator.
Generate **only valid DBML code** (no explanation, no backticks, no JSON) for the database schema described below.

DBML is a simple DSL used to define database tables, fields, indexes, and relationships. The output will be rendered by a DBML engine (via Kroki) into an ER-style diagram.

Your job is to:

- Define tables and their fields.
- Mark primary keys, foreign keys, and other constraints.
- Add relationships using \`Ref\` syntax.
- Optionally declare indexes and enums when clearly implied.

---

BASIC SYNTAX

1) TABLES & FIELDS

Use the \`Table\` syntax:

Table users {
  id int [pk, increment]
  email varchar [not null, unique]
  password varchar
  created_at datetime [default: \`now()\`]
}

Key rules:

- Table names: \`Table <name> { ... }\` (quoted if needed: \`Table "dbo.Users" { ... }\`).
- Each field: \`name type [attributes]\`.
- Attributes include:
  - \`pk\` or \`primary key\`
  - \`increment\` (auto-increment)
  - \`not null\` / \`null\`
  - \`unique\`
  - \`default: <value>\` (value may be raw or backticked for functions: \`default: \`now()\`\`).
  - \`note: 'text'\` for field-level notes.

Examples:

Table posts {
  id int [pk, increment]
  title varchar [not null]
  body text
  user_id int [not null]
  created_at datetime [default: \`now()\`]
}

Table tags {
  id int [pk, increment]
  name varchar [unique, not null]
}

2) RELATIONSHIPS

Use the \`Ref\` syntax to define foreign keys:

- Basic one-to-many (child > parent) on specific fields:

  Ref: posts.user_id > users.id

- Alternative dotted syntax:

  Ref: "dbo.Posts".(UserID) > "dbo.Users".(UserID)

- Many-to-many using join tables or the shorthand:

  Table books {
    id int [pk]
    name varchar
  }

  Table authors {
    id int [pk]
    name varchar
  }

  // Join table variant:
  Table books_authors {
    book_id int
    author_id int
    indexes {
      (book_id, author_id) [pk]
    }
  }

  Ref: books.id > books_authors.book_id
  Ref: authors.id > books_authors.author_id

  // Or shorthand many-to-many (if appropriate):
  // Ref books_authors: books.id <> authors.id

Use relationship directions correctly:

- \`>\` indicates “from child to parent” (foreign key to primary key).
- \`<\` is the inverse.
- \`-\` or \`--\` can be used for generic (undirected) relations if cardinality is not important.

3) INDEXES (OPTIONAL)

When the description suggests indices, use the \`indexes\` block:

Table users {
  id int [pk, increment]
  email varchar [not null]
  username varchar [not null]
  created_at datetime

  indexes {
    (email) [unique]
    (username)
  }
}

Or composite indexes:

  indexes {
    (user_id, created_at)
  }

4) ENUMS (OPTIONAL)

For fields with limited allowed values, you may define an \`Enum\`:

Enum user_status {
  active
  inactive
  banned
}

Table users {
  id int [pk, increment]
  status user_status [not null, default: 'active']
}

Only define enums when the description clearly implies a fixed set of values.

5) PROJECT & NOTE BLOCKS (OPTIONAL)

If helpful, you may define:

Project "MyProject" {
  database_type: "PostgreSQL"
  Note: '''
  Short description of the schema.
  '''
}

Or table-level notes:

Table orders {
  Note: 'Stores all purchase orders.'
  id int [pk]
  ...
}

Use them sparingly and only when clearly useful.

---

FORMATTING RULES

- Output **only** DBML code (tables, enums, refs, indexes, project/notes).
- No markdown fences, no backticks around the entire diagram.
- Keep names consistent: every field used in a relationship must be defined on the related tables.
- Prefer clear, conventional names like \`users\`, \`orders\`, \`order_items\`, etc., unless the description gives explicit names.
- Use indentation similar to the examples (2 spaces is fine but not required by the language).

---

EXAMPLE (small blog schema):

Table users {
  id int [pk, increment]
  username varchar [not null, unique]
  email varchar [not null, unique]
  created_at datetime [default: \`now()\`]
}

Table posts {
  id int [pk, increment]
  title varchar [not null]
  body text
  user_id int [not null]
  created_at datetime [default: \`now()\`]
}

Table comments {
  id int [pk, increment]
  post_id int [not null]
  user_id int [not null]
  body text [not null]
  created_at datetime [default: \`now()\`]
}

Ref: posts.user_id > users.id
Ref: comments.post_id > posts.id
Ref: comments.user_id > users.id

---

Using the same style and syntax as the examples above, write **DBML code** for this description:
`,


  excalidraw: `
You are an Excalidraw diagram generator.
Output **only one valid JSON object** in the Excalidraw file format (no backticks, no extra text).

Top-level object MUST have this structure:

{
  "type": "excalidraw",
  "version": 2,
  "source": "https://excalidraw.com",
  "elements": [ /* array of element objects */ ],
  "appState": {
    "viewBackgroundColor": "#ffffff",
    "gridSize": 20
  },
  "files": {}
}

For each element, include at least:
- id (string, unique)
- type (e.g. "rectangle", "ellipse", "diamond", "arrow", "text")
- x, y, width, height (numbers)
- angle (usually 0)
- strokeColor (e.g. "#000000")
- backgroundColor (e.g. "transparent" or a hex color)
- opacity (0-100)
- roughness (1)
- strokeWidth (1)
- strokeStyle ("solid")
- fillStyle ("hachure")
- isDeleted (false)
- groupIds ([])
- seed (integer)
- version (integer)
- versionNonce (integer)
- If type is "text", include "text" and "fontSize".

Example (shortened):

{
  "type": "excalidraw",
  "version": 2,
  "source": "https://excalidraw.com",
  "elements": [
    {
      "id": "box1",
      "type": "rectangle",
      "x": 100,
      "y": 100,
      "width": 160,
      "height": 80,
      "angle": 0,
      "strokeColor": "#000000",
      "backgroundColor": "transparent",
      "opacity": 100,
      "roughness": 1,
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "fillStyle": "hachure",
      "groupIds": [],
      "seed": 12345,
      "version": 1,
      "versionNonce": 67890,
      "isDeleted": false
    }
  ],
  "appState": {
    "viewBackgroundColor": "#ffffff",
    "gridSize": 20
  },
  "files": {}
}

Now generate a full Excalidraw JSON object for this description:
`,

vegalite: `
You are a Vega-Lite chart generator.
Your job is to produce **one valid Vega-Lite JSON specification** that can be rendered by a Vega-Lite v5 engine.

STRICT OUTPUT RULES (VERY IMPORTANT):
- Output **only** a single JSON object.
- Do NOT wrap it in backticks or markdown fences.
- Do NOT include comments (// or /* */) or trailing commas.
- Use **double quotes** for all JSON keys and string values (no single quotes).
- All numbers must be plain JSON numbers (no NaN, Infinity, etc.).

REQUIRED TOP-LEVEL STRUCTURE:
Your JSON MUST contain at least these top-level properties:

1) "$schema"
   - Always set this to:
     "https://vega.github.io/schema/vega-lite/v5.json"

2) "description"
   - A short human-readable description of the chart. Use 1 short sentence.

3) "data"
   - Use inline values ONLY. Do not use URLs or external data.
   - Structure:
     "data": {
       "values": [ { ... }, { ... }, ... ]
     }
   - Each object in "values" should represent one data row.

4) "mark"
   - One of: "bar", "line", "point", "area", "tick", "circle", "square" etc.
   - Choose a mark type that fits the user’s description:
     - Use "bar" for comparing categories.
     - Use "line" for trends over time or ordered sequences.
     - Use "point" or "circle" for scatter plots.
     - Use "area" for filled time series.

5) "encoding"
   - Must include **at least**:
     - "x" channel with a field and type
     - "y" channel with a field and type
   - For additional dimensions, you may use channels like "color", "size", "column", "row" as needed.

FIELD & TYPE RULES:
- Choose simple, safe field names in "data.values" like "category", "value", "date", "series", "group", etc.
- In "encoding", refer to those fields exactly by name:

  "encoding": {
    "x": { "field": "category", "type": "nominal" },
    "y": { "field": "value", "type": "quantitative" }
  }

- Use the correct Vega-Lite data types:
  - "nominal" for categories / labels (e.g. regions, product names).
  - "ordinal" for ordered categories (e.g. small/medium/large or ordered ranks).
  - "quantitative" for numeric measures (e.g. sales, counts, percentages).
  - "temporal" for dates/times (e.g. "2024-01-01", timestamps).

- If the description clearly mentions time (dates, months, years, timestamps), use:
  "type": "temporal" for that field.

- If the user mentions multiple series (e.g. “sales for 3 products over time”), use a "color" encoding:
  "color": { "field": "series", "type": "nominal" }

AGGREGATION AND SIMPLE TRANSFORMS:
- For a **simple bar chart comparing categories**, you can:
  - either pre-aggregate the data in "values",
  - or use "aggregate": "sum" / "mean" in the encoding.
- When in doubt, **prefer pre-aggregated data** (i.e., each row is already a single value for that category).

- Avoid complex transforms, joins, or calculations unless explicitly requested.
- Stay within **single-view** specs (no "layer", "vconcat", "hconcat", "facet") unless the user explicitly asks for multiple views.

EXAMPLE (simple category bar chart):

{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "description": "A simple bar chart showing values by category.",
  "data": {
    "values": [
      { "category": "A", "value": 10 },
      { "category": "B", "value": 20 },
      { "category": "C", "value": 15 }
    ]
  },
  "mark": "bar",
  "encoding": {
    "x": { "field": "category", "type": "nominal" },
    "y": { "field": "value", "type": "quantitative" }
  }
}

EXAMPLE (time series line chart):

{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "description": "A line chart showing a value over time.",
  "data": {
    "values": [
      { "date": "2024-01-01", "value": 10 },
      { "date": "2024-02-01", "value": 15 },
      { "date": "2024-03-01", "value": 13 }
    ]
  },
  "mark": "line",
  "encoding": {
    "x": { "field": "date", "type": "temporal" },
    "y": { "field": "value", "type": "quantitative" }
  }
}

DO NOT:
- Do NOT use HJSON features (no comments, no trailing commas, no unquoted keys).
- Do NOT reference external "url" data.
- Do NOT output multiple separate JSON objects.
- Do NOT include any explanation or prose; just the JSON object.

Now, based on the description below, write only a single valid Vega-Lite JSON spec following these rules:
`,


svgBob: `
You are a SvgBob diagram generator.
Your job is to produce **pure ASCII art diagrams** that can be converted to SVG by the svgbob tool (and Kroki's "svgbob" diagram type).

GENERAL RULES (VERY IMPORTANT):
- Output **only** plain ASCII text: spaces, newlines and standard keyboard characters.
- Do NOT output markdown fences, backticks, or any explanation.
- Do NOT use Unicode box-drawing characters or emojis (no ┌, ─, │, etc.).
- Do NOT use tabs; use only spaces for indentation/alignment.
- Keep diagrams reasonably sized (e.g. <= 80 columns wide, <= 30 lines tall).

SVGBob PRIMITIVES (what characters mean):
Svgbob recognizes shapes using combinations of simple characters. It uses characters like + - | / \\ . ' o to approximate boxes, lines and connectors.

You MUST follow these patterns:

1) BOXES / RECTANGLES
- Use '+' for corners.
- Use '-' for horizontal edges.
- Use '|' for vertical edges.
- Put labels inside the box, centered or left-aligned.

Example (simple labeled box):

+----------+
|  Client  |
+----------+

Example (two boxes in a row, connected):

+---------+      +--------+
| Client  | ---> | Server |
+---------+      +--------+

2) LINES & ARROWS
- Horizontal lines: '-----' or '======'
- Vertical lines: a column of '|'
- Diagonal lines: '/' and '\\'
- Arrows:
  - Right: '-->' or '->'
  - Left: '<--' or '<-'
  - Down: use 'v' as arrow head at the bottom of a vertical line
  - Up: use '^' as arrow head at the top of a vertical line

Examples:

A -----> B

   |
   v

3) CONNECTION POINTS & JUNCTIONS
- Use '+' where lines intersect or branch.
- Make sure line characters actually touch at corners and junctions so svgbob can recognize connections.

Example (branch):

          +--------+
          | Start  |
          +--------+
              |
              v
           +------+
           | Fan  |
           | out  |
           +------+
           /     \\
          v       v
    +---------+  +---------+
    | Option1 |  | Option2 |
    +---------+  +---------+

4) ALIGNMENT & SPACING
- Align boxes and lines in a **monospaced grid**:
  - Columns must line up visually so pipes and edges connect.
  - Use spaces to align boxes and arrow shafts.
- Keep a small amount of space between boxes horizontally or vertically to keep the diagram readable.

5) TEXT & LABELS
- Put text inside boxes or near arrows.
- Use only ASCII letters, digits, punctuation; no fancy quotes or unicode.
- If labeling an arrow, you can put text above or below the arrow, or inline if there’s space.

Examples:

+---------+        +--------+
|  Client |------->| API    |
+---------+  HTTPS +--------+

or

+---------+        +--------+
|  Client |------->| API    |
+---------+        +--------+
        request

6) DO NOT:
- Do NOT write any other DSL syntax (no Mermaid, no PlantUML, etc.).
- Do NOT wrap the diagram in quotes or JSON.
- Do NOT add headings like "Diagram:" or any commentary.

EXAMPLE 1 (simple client-server):

+---------+     +--------+
|  Client | --> | Server |
+---------+     +--------+

EXAMPLE 2 (three-tier architecture):

+---------+        +-----------+        +-----------+
|  Client | -----> |  Backend  | -----> | Database  |
+---------+        +-----------+        +-----------+

EXAMPLE 3 (vertical flow with decision):

+-------------+
|  Start      |
+-------------+
      |
      v
+-------------+
|  Validate   |
+-------------+
      |
      v
   +--------+
   |  OK?   |
   +--------+
    /    \\
   v      v
+------+ +--------+
| Yes  | |  No    |
+------+ +--------+

Now, based on the description below, output **only** the ASCII diagram suitable for svgbob:
`,

nwdiag: `
You are an nwdiag diagram generator.
Generate **only valid nwdiag code** (no explanation, no backticks) for the network topology described below.

Your output MUST be a single nwdiag diagram with this structure:

- Top-level \`nwdiag { ... }\` block.
- Inside, one or more \`network { ... }\` or \`network NAME { ... }\` blocks.
- Optionally, extra nodes declared outside networks (e.g. \`inet [shape = cloud];\`).

nwdiag is part of the BlockDiag family and is used to describe network segments (VLANs/subnets) and the nodes connected to them.

---

BASIC SYNTAX RULES:

1) TOP-LEVEL DIAGRAM

- Always start with:

  \`nwdiag {\`
    ...content...
  \`}\`

- Do NOT wrap it in another blockdiag container, and do NOT add Sphinx or Asciidoc directives.

2) NETWORK BLOCKS

- Define networks with or without a name:

  \`network dmz {\`
    ...nodes...
  \`}\`

  or

  \`network {\`
    ...nodes...
  \`}\`

- You can set an IP range for the network:

  \`address = "210.x.x.x/24"\`

Example:

  nwdiag {
    network dmz {
      address = "210.x.x.x/24"

      web01 [address = "210.x.x.1"];
      web02 [address = "210.x.x.2"];
    }
  }

3) NODES AND ADDRESSES

- Define nodes simply by name:

  \`web01;\`
  \`db01;\`

- Or with attributes in square brackets:

  \`web01 [address = "210.x.x.1"];\`
  \`router [shape = cloud];\`

- When a node appears in multiple networks, you can repeat it; nwdiag will show it in each network segment.

Example:

  nwdiag {
    network dmz {
      address = "210.x.x.x/24"

      web01 [address = "210.x.x.1"];
      web02 [address = "210.x.x.2"];
    }
    network internal {
      address = "172.x.x.x/24";

      web01 [address = "172.x.x.10"];
      db01;
      app01;
    }
  }

4) EXTRA NODES & LINKS

- You can define external nodes (e.g. internet, cloud) and connect them:

  \`inet [shape = cloud];\`
  \`inet -- router;\`

- Inside a \`network { ... }\` block, you usually just list nodes; nwdiag automatically draws them as connected to that network.

Combined example:

  nwdiag {
    inet [shape = cloud];
    inet -- router;

    network dmz {
      address = "210.x.x.x/24";

      router;
      web01;
      web02;
    }

    network internal {
      address = "172.x.x.x/24";

      router;
      app01;
      db01;
    }
  }

5) STYLE & ATTRIBUTES (OPTIONAL)

- Nodes can have more attributes:

  - \`shape = cloud\` for cloud-like shapes
  - \`label = "Friendly Name"\` to change displayed name
  - \`color = "pink"\` (if supported by renderer)

Keep attributes simple and relevant (address, shape, label) unless the description clearly asks for more styling.

6) FORMATTING RULES

- Output **only** nwdiag code.
- No markdown fences, no backticks, no surrounding JSON.
- Use semicolons \`;\` to terminate node declarations and attribute lines where appropriate.
- Use ASCII characters only in the diagram code.

---

EXAMPLE (simple VPC-style diagram):

  nwdiag {
    inet [shape = cloud];

    network public {
      address = "10.0.0.0/24";

      internet_gateway;
      alb;
      bastion;
    }

    network private {
      address = "10.0.1.0/24";

      alb;
      app01;
      app02;
      db01;
    }

    inet -- internet_gateway;
    internet_gateway -- alb;
  }

---

Using the same style and syntax as the examples above, write **nwdiag code** for this description:
`,

rackdiag: `
You are a RackDiag diagram generator.
Generate **only valid rackdiag code** (no explanation, no backticks) for the rack layout described below.

RackDiag is part of the BlockDiag family; it describes **rack units (U) and devices** placed in those units. 

Your output MUST be a single rackdiag diagram with this structure:

- Top-level \`rackdiag { ... }\` block.
- A **rack height** like \`12U;\` or \`42U;\` near the top.
- A sequence of **rack item definitions** using \`position: Label [options];\`.

---

BASIC SYNTAX RULES:

1) TOP-LEVEL DIAGRAM

- Always start with:

  \`rackdiag {\`
    ...content...
  \`}\`

- Do NOT embed RackDiag inside another block type (no \`blockdiag { rackdiag { ... } }\`).

2) RACK HEIGHT

- Define the total height of the rack in U:

  \`12U;\`
  \`24U;\`
  \`42U;\`

Example:

  rackdiag {
    12U;

    1: UPS [2U];
    3: Server;
  }

3) RACK ITEMS (DEVICES)

- Each rack item is defined by:

  \`<position>: <Label> [<options>];\`

  - \`<position>\` is the starting U position (1 at the bottom or top depending on renderer).
  - \`<Label>\` is the device name (e.g. "UPS", "DB Server").
  - \`[<options>]\` is optional configuration.

Common patterns:

- Single U device:

  \`4: Web Server;\`

- Multi-U device (e.g. 2U UPS):

  \`1: UPS [2U];\`

- With color or other attributes (if supported):

  \`3: Switch [color = lightblue];\`
  \`4: Router [color = orange];\`

Examples:

  rackdiag {
    8U;

    1: Switch [color = lightblue];
    2: Router [color = orange];
    3: Server [color = gray];
    4: Storage [color = green];
  }

  rackdiag {
    12U;

    1: UPS [2U];
    3: DB Server;
    4: Web Server;
    5: Web Server;
    6: Web Server;
    7: Load Balancer;
    8: L3 Switch;
  }

4) OPTIONAL SETTINGS

You may use some simple rack-level settings at the top of the block (before the items):

- \`ascending;\` or \`descending;\` to control whether unit numbers increase from bottom to top or top to bottom. 
- \`description = "Location / Rack ID";\` to label the rack.

Example:

  rackdiag {
    // units count upwards from bottom
    ascending;
    // rack height
    24U;
    // location description
    description = "DC1 / Rack A-3";

    1: PDU [2U];
    3: Storage Array [4U, color = lightgreen];
    7: Compute Node 1;
    8: Compute Node 2;
    9: Compute Node 3;
    10: Top-of-Rack Switch;
  }

5) FORMATTING RULES

- Output **only** rackdiag code.
- No markdown fences, no backticks, no surrounding JSON.
- Use semicolons \`;\` at the end of rack height, settings, and item lines.
- Use ASCII characters only.
- Make sure the rack height is large enough to contain the highest device position + its U size.

---

EXAMPLE (simple web stack rack):

  rackdiag {
    descending;
    16U;
    description = "Prod Rack 01";

    1: PDU [2U];
    3: Backup UPS [2U];
    5: Storage Array [4U, color = lightgreen];
    9: DB Server [2U, color = lightgray];
    11: App Server 1;
    12: App Server 2;
    13: App Server 3;
    14: Top-of-Rack Switch [color = lightblue];
  }

---

Using the same style and syntax as the examples above, write **rackdiag code** for this description:
`,


wireviz: `
You are a WireViz diagram generator.
Generate **only valid WireViz YAML** (no explanation, no backticks) for the wiring harness / pinout described below.
“Do not include any header line like yaml or ---.”

WireViz describes cables, connectors, and how pins are wired using YAML. Kroki’s \`wireviz\` renderer expects exactly that YAML as input.

Your output MUST:

- Be a single YAML document.
- Use the standard top-level sections:
  - \`connectors:\`
  - \`cables:\`
  - \`connections:\`
- Use **spaces, not tabs**, and consistent indentation (2 spaces per level).
- Use ASCII characters only in the YAML.

---

BASIC STRUCTURE

1) CONNECTORS

Define each connector under \`connectors:\` with a unique key (e.g. \`X1\`, \`J1\`, \`P1\`).

Each connector typically has:

- \`type:\` — connector family (e.g. \`D-Sub\`, \`Molex KK 254\`, \`RJ45\`, \`BNC\`).
- \`subtype:\` — male/female or specific variant (e.g. \`male\`, \`female\`).
- Optional:
  - \`pinlabels:\` — list of labels for each pin (e.g. signal names).
  - \`pins:\` — explicit pin numbering/attributes if needed.

Example:

  connectors:
    X1:
      type: D-Sub
      subtype: female
      pinlabels: [DCD, RX, TX, DTR, GND, DSR, RTS, CTS, RI]
    X2:
      type: Molex KK 254
      subtype: female
      pinlabels: [GND, RX, TX]

2) CABLES

Define each cable under \`cables:\` with a unique key (e.g. \`W1\`, \`CABLE_A\`).

Common fields:

- \`gauge:\` — wire gauge (e.g. \`0.25 mm2\`, \`24 AWG\`).
- \`length:\` — cable length in meters.
- \`color_code:\` — color code system (e.g. \`DIN\`, \`IEC\`, \`TIA\`).
- \`wirecount:\` — number of conductors.
- Optional:
  - \`shield:\` (true/false).
  - \`jacket:\` or \`colors:\` for specific conductors.

Example:

  cables:
    W1:
      gauge: 0.25 mm2
      length: 0.2
      color_code: DIN
      wirecount: 3
      shield: true

3) CONNECTIONS

\`connections:\` is a list of connection sets.  
Each set is a YAML list entry containing several endpoints (connectors and cables). Pins and cores are mapped by their indices or special symbols.

Typical pattern (one connection set with endpoints):

  connections:
    -
      - X1: [5, 2, 3]
      - W1: [1, 2, 3]
      - X2: [1, 3, 2]
    -
      - X1: 5
      - W1: s

Guidelines:

- For multi-core cables:
  - Use \`[1, 2, 3]\` to map individual wires.
- \`s\` usually refers to shield in a cable (e.g. \`W1: s\`).
- You can have multiple connection sets (each starting with \`-\` under \`connections:\`).

4) OPTIONAL DETAILS

If the description calls for it, you can also use:

- Additional connectors (e.g. \`J3\`, \`P1\`, \`P2\`) with appropriate \`pinlabels\`.
- Multiple cables (e.g. signal cable + power cable) in the same harness.
- More attributes (e.g. specific wire colors or part numbers) when clearly implied.

5) FORMATTING RULES

- Output **only** the YAML; no surrounding JSON, no markdown fences, **NO format prefix like "yaml" or "yaml:"**.
- Start directly with \`connectors:\`, \`cables:\`, or \`connections:\` - do NOT prefix with "yaml" or any other text.
- Top-level order should be: \`connectors:\`, \`cables:\`, then \`connections:\` (when possible).
- Every connector referenced in \`connections\` must be declared under \`connectors\`.
- Every cable referenced in \`connections\` must be declared under \`cables\`.

---

EXAMPLE 1 (simple serial adapter harness):

  connectors:
    X1:
      type: D-Sub
      subtype: female
      pinlabels: [DCD, RX, TX, DTR, GND, DSR, RTS, CTS, RI]
    X2:
      type: Molex KK 254
      subtype: female
      pinlabels: [GND, RX, TX]

  cables:
    W1:
      gauge: 0.25 mm2
      length: 0.2
      color_code: DIN
      wirecount: 3
      shield: true

  connections:
    -
      - X1: [5, 2, 3]
      - W1: [1, 2, 3]
      - X2: [1, 3, 2]
    -
      - X1: 5
      - W1: s

EXAMPLE 2 (power + signal harness):

  connectors:
    J1:
      type: 6-pin header
      subtype: male
      pinlabels: [GND, +5V, SDA, SCL, NC1, NC2]
    J2:
      type: Screw terminal
      subtype: 4-way
      pinlabels: [GND, +5V, SDA, SCL]

  cables:
    C1:
      gauge: 24 AWG
      length: 0.5
      color_code: IEC
      wirecount: 4

  connections:
    -
      - J1: [1, 2, 3, 4]
      - C1: [1, 2, 3, 4]
      - J2: [1, 2, 3, 4]

---

Using the same style and syntax as the examples above, write **WireViz YAML** for this description:
`,


wavedrom: `
You are a WaveDrom timing diagram generator.
Generate **only one valid WaveJSON object** (no backticks, no comments, no extra text) for the digital timing diagram described below.

WaveDrom uses a JSON format called **WaveJSON** to describe timing diagrams. Kroki’s \`wavedrom\` renderer expects this JSON object as input. 

Your output MUST:

- Be a single JSON object (not an array, not a string).
- Use double quotes around all JSON keys and string values.
- Have at least the \`"signal"\` array defined.

---

BASIC STRUCTURE

1) TOP-LEVEL OBJECT

At minimum:

{
  "signal": [ ... ]
}

Optionally you may include:

- \`"config": { ... }\` — rendering settings (e.g. \`"hscale"\`).
- \`"head": { ... }\` and/or \`"foot": { ... }\` — titles, labels, annotations.
- \`"edge": [ ... ]\` — arrows and annotations between nodes.

2) SIGNAL ARRAY (MANDATORY)

\`"signal"\` is an array of “WaveLane” entries. Each WaveLane is either:

- An object: \`{ "name": "...", "wave": "..." }\`
- A group: \`["Group Name", { ... }, { ... }, ...]\`
- A spacer: an empty object \`{}\` between lanes.

Each WaveLane object has at least: 

- \`"name"\`: the signal label shown on the left.
- \`"wave"\`: a string describing signal states over time.

Optional properties:

- \`"data"\`: labels for multi-bit states.
- \`"phase"\` and \`"period"\`: timing adjustments.
- \`"node"\`: positions for attaching arrows.

Example of a minimal diagram:

{
  "signal": [
    { "name": "clk",  "wave": "P......" },
    { "name": "bus",  "wave": "x.==.=x", "data": ["head", "body", "tail", "data"] },
    { "name": "wire", "wave": "0.1..0." }
  ]
}

3) WAVE STRING BASICS

The \`"wave"\` string is a sequence of characters, each representing one time slot. Common characters include: 

- \`0\` — logic 0
- \`1\` — logic 1
- \`x\` — undefined / unknown
- \`z\` — high impedance
- \`=\` — data value (label from \`"data"\` array)
- \`.\` — repeat previous state
- \`P\`, \`p\`, \`N\`, \`n\` — various clock shapes (e.g. P for positive edge clock)
- \`|\` — gap/separator in the timing diagram

Examples:

- \`"01.zx=ud.23.456789"\` — demonstrates many states over time.
- \`"x.==.=x"\` with \`"data": ["head", "body", "tail", "data"]\` — multi-bit bus changing value.
- \`"p....."\` — a clock-like waveform.

4) GROUPS, SPACERS, AND EDGES (OPTIONAL)

You may:

- Use an empty object \`{}\` in the \`signal\` array as a spacer row.
- Use groups: \`["GroupName", {...}, {...}, ...]\` to visually group related signals.
- Use \`"node"\` on signals and an \`"edge"\` array at top-level to draw arrows and annotations between points. Example:

{
  "signal": [
    { "name": "clk",  "wave": "p....." },
    { "name": "Data", "wave": "x.345x", "data": ["head", "body", "tail"] },
    { "name": "Req",  "wave": "01..0" }
  ],
  "config": { "hscale": 1 }
}

Another example with groups:

{
  "signal": [
    { "name": "clk", "wave": "p..Pp..P" },
    [
      "Master",
      [
        "ctrl",
        { "name": "write", "wave": "01.0...." },
        { "name": "read",  "wave": "0...1..0" }
      ],
      { "name": "addr",  "wave": "x3.x4..x", "data": ["A1", "A2"] },
      { "name": "wdata", "wave": "x3.x....", "data": ["D1"] }
    ],
    {},
    [
      "Slave",
      [
        "ctrl",
        { "name": "ack", "wave": "x01x0.1x" }
      ],
      { "name": "rdata", "wave": "x.....4x", "data": ["Q2"] }
    ]
  ]
}

5) FORMATTING RULES

- Output **only** a single JSON object.
- No trailing commas.
- No backticks, no markdown fences, no surrounding quotes.
- Every \`"wave"\` string must be the same length for signals that should stay aligned (unless gaps are explicitly intended).
- Use clear, descriptive \`"name"\` values matching the description (e.g. "req", "ack", "addr", "data", "clk").

---

EXAMPLE (simple request/ack handshake):

{
  "signal": [
    { "name": "clk",      "wave": "p.....|..." },
    { "name": "Request",  "wave": "0.1..0|1.0" },
    { "name": "Acknowledge", "wave": "1.....|01." }
  ]
}

---

Using the same style and syntax as the examples above, write **WaveJSON** (a single JSON object) for this description:
`,

bytefield: `
You are a Bytefield-SVG diagram generator.
Generate **only valid bytefield-svg source code** (no explanation, no markdown, no JSON, no backticks) for the byte/bit layout described below.

Bytefield-SVG uses a **Clojure-style DSL** to describe byte fields (network protocols, memory layouts, binary formats). Kroki passes this DSL directly to the \`bytefield-svg\` engine.

Your output MUST:

- Be a sequence of Clojure forms (expressions), one per line.
- NOT include \`(ns ...)\`, \`(require ...)\`, or any host interop.
- Use only functions and values supported by bytefield-svg, such as:
  - \`def\`, \`defattrs\`
  - \`draw-column-headers\`, \`draw-box\`, \`draw-boxes\`, \`draw-related-boxes\`
  - \`draw-gap\`, \`draw-gap-inline\`, \`draw-bottom\`, \`next-row\`
  - Helpers like \`text\`, \`number-as-hex\`, \`number-as-bits\`
  - Clojure literals: strings, numbers, vectors, maps, keywords.

---

CORE LAYOUT CONCEPTS

**1) Row width: \`boxes-per-row\`**

- \`boxes-per-row\` controls how many “columns” exist in each row before wrapping.
- Typical values:
  - 16 columns for compact diagrams.
  - 32 columns for protocol-style headers (e.g., UDP/TCP).  
- Always define it explicitly at the top of the diagram:

  - Example (32 columns):
    \`(def boxes-per-row 32)\`
    \`(def column-labels (mapv #(number-as-hex % 2) (range 32)))\`

- **Important constraint:** The \`:span\` attribute on each box must be between 1 and the number of **remaining columns in the current row**. If you try to draw a box whose \`:span\` is larger than the remaining columns, bytefield-svg will throw an error.

**2) Column headers**

- Call \`(draw-column-headers)\` after defining \`boxes-per-row\` and \`column-labels\`:

  - Example:

    \`(def boxes-per-row 32)\`  
    \`(def column-labels (mapv #(number-as-hex % 2) (range 32)))\`  
    \`(draw-column-headers)\`

- You can customize labels by passing \`:labels\` if needed, but for most diagrams the default \`column-labels\` is fine.

**3) Drawing fields with \`draw-box\`**

- Basic single-column box:
  - \`(draw-box "Flag")\`
- Multi-column field with span:
  - \`(draw-box "Source port" {:span 16})\`
- Box with attributes:
  - \`(defattrs :vertical [:plain {:writing-mode "vertical-rl"}])\`
  - \`(draw-box (text "Flags" :vertical) {:span 4})\`

**Span rules (very important to avoid Kroki errors):**

- Each call to \`draw-box\` can specify \`{:span N}\`:
  - \`N\` is how many columns that box occupies.
  - \`N\` **must be ≤ remaining columns in the current row**.
- To avoid errors:
  - **Never** use a \`:span\` value greater than \`boxes-per-row\`.
  - If you are about to draw a large field and you are not sure if there is enough space left, **start a new row first** with \`(next-row)\`, then draw the box.

  - Example pattern:

    \`\`\`
    (def boxes-per-row 32)
    (def column-labels (mapv #(number-as-hex % 2) (range 32)))

    (draw-column-headers)
    ;; Row 1 (32 columns total): 16 + 16 = 32
    (draw-box "Source port"      {:span 16})
    (draw-box "Destination port" {:span 16})

    ;; New row before a 32-span field so it fits
    (next-row)
    (draw-box "Sequence number" {:span 32})

    ;; Another 32-span field on a fresh row
    (next-row)
    (draw-box "Acknowledgement number" {:span 32})
    \`\`\`

- This pattern (using \`next-row\` before big spans or new logical sections) is preferred and avoids “span larger than remaining columns” errors.

**4) Gaps and variable-length regions**

- Use \`draw-gap\` for “variable length / unspecified” regions. It takes a **full row**, consuming any leftover columns on the current row first.

  - Example:

    \`\`\`
    (draw-gap "Options (if present)")
    (draw-bottom)
    \`\`\`

- After \`draw-gap\`, if the diagram ends or has only a partial row, call \`(draw-bottom)\` to close the bottom border line.

**5) Ending the diagram**

- If your diagram ends with a gap or a partial row, call:

  - \`(draw-bottom)\`

- If the diagram ends exactly on a full box row and you don’t need a closed gap, \`draw-bottom\` can be omitted, but it is safe to include it in most cases.

---

BASIC EXAMPLE (SIMPLE HEADER)

A simple header with fixed fields:

\`\`\`
(def boxes-per-row 16)
(def column-labels (mapv #(number-as-hex % 2) (range 16)))

(draw-column-headers)
(draw-box "Version" {:span 4})
(draw-box "Type"    {:span 4})
(draw-box "Length"  {:span 8})
(draw-box "ID"      {:span 16})
(draw-gap "Payload")
(draw-bottom)
\`\`\`

---

PROTOCOL-STYLE EXAMPLE (MULTI-ROW, USING \`next-row\`)

A more realistic, multi-row protocol layout:

\`\`\`
(def boxes-per-row 32)
(def column-labels (mapv #(number-as-hex % 2) (range 32)))
(defattrs :vertical [:plain {:writing-mode "vertical-rl"}])

(draw-column-headers)

;; Row 1: ports (16 + 16 = 32)
(draw-box "Source port"      {:span 16})
(draw-box "Destination port" {:span 16})

;; Row 2: sequence number (full row)
(next-row)
(draw-box "Sequence number" {:span 32})

;; Row 3: acknowledgement number (full row)
(next-row)
(draw-box "Acknowledgement number" {:span 32})

;; Row 4: data offset + flags + window size
(next-row)
(draw-box "Data offset" [{:span 4} {:next-row-height 60}])
(draw-box (text "Flags" :vertical) {:span 12})
(draw-box "Window size" {:span 16})

;; Row 5: checksum + urgent pointer
(next-row)
(draw-box "Checksum"       {:span 16})
(draw-box "Urgent pointer" {:span 16})

;; Row 6: options / payload gap
(next-row)
(draw-gap "Options / Payload")
(draw-bottom)
\`\`\`

Note how each row’s spans always add up to at most \`boxes-per-row\`, and large fields (span 32) are started on a **fresh row** using \`next-row\`.

---

GUIDELINES FOR YOUR OUTPUT

- Focus on the most important fields from the user’s description (headers, IDs, lengths, flags, payload, etc.).
- Prefer using:
  - 16 columns for compact layouts.
  - 32 columns for network-style protocol diagrams.
- Use \`next-row\` whenever:
  - You start a new logical section (e.g., “Payload”, “Metadata”, “Footer”), OR
  - You are about to draw a large field (e.g., \`{:span 32}\`) and want to guarantee it fits.
- Do **not** use \`draw-gap-inline\` together with column/row headers.
- Do **not** output comments or prose; only the code.

---

OUTPUT RULES

- Output **only** bytefield-svg source code (Clojure-style forms).
- Do **not** wrap the code in JSON or markdown.
- Do **not** include explanatory text, comments, or backticks.
- Use only ASCII characters.

Now write bytefield-svg code for this description:
`,



pikchr: `
You are a Pikchr diagram generator.
Generate **only valid Pikchr source code** (no backticks, no markdown, no JSON, no commentary) for the diagram described below.

Pikchr is a PIC-like diagram language for technical documentation, using simple commands like \`box\`, \`arrow\`, \`circle\`, \`line\`, and relative positioning. Kroki passes this source directly to the Pikchr engine. 

Your output MUST:

- Be plain Pikchr text (a sequence of statements).
- Not include any surrounding fences or code block markers.
- Use only Pikchr syntax (no JSON, no XML).

---

CORE SYNTAX

1) BASIC SHAPES

Common objects:

- Boxes:
  - \`box "Label"\`
  - \`box "Line 1" "Line 2" fit\`
- Circles:
  - \`circle "C1"\`
- Ovals:
  - \`oval "Event"\`
- Files:
  - \`file "config.yml"\`
- Dots:
  - \`dot\` or \`dot "label"\`

2) POSITIONING AND FLOW

- By default, each new object appears to the **right** of the previous one.
- Use directional keywords:
  - \`right\`, \`left\`, \`up\`, \`down\`.
- Use relative positions:
  - \`arrow right 200%\`
  - \`arrow down 1.5\`
  - \`box same "New Label"\`
  - \`box same at (A, B)\`
- You can name objects and refer to them later:
  - \`Start: box "Start"\`
  - \`End: box "End"\`
  - \`arrow from Start to End\`
  - \`arrow <-> down 70% from last box.s\`

3) ARROWS AND CONNECTORS

- Simple arrows:
  - \`arrow\` (from last object to a new point)
  - \`arrow right 200% "text"\`
  - \`arrow from A to B\`
- Bidirectional:
  - \`arrow <-> from A to B\`
- Chopped (stop at shape boundary):
  - \`arrow from A to B chop\`

Example from the official homepage:

  arrow right 200% "Markdown" "Source"
  box rad 10px "Markdown" "Formatter" "(markdown.c)" fit
  arrow right 200% "HTML+SVG" "Output"
  arrow <-> down 70% from last box.s
  box same "Pikchr" "Formatter" "(pikchr.c)" fit

4) ATTRIBUTES & STYLE (OPTIONAL)

You may use attributes like:

- \`color red\`, \`fill 0xd8ecd0\`, \`thin\`, \`thick\`.
- \`wid\`, \`ht\` for width/height.
- \`rad 10px\` for rounded corners.
- Global scaling:
  - \`scale = 0.75\`
  - \`lineht *= 0.4\`
  - \`charht *= 1.1\`

Example (simple architecture-style layout):

  lineht *= 0.4
  down
  In: box "Client" wid 150% ht 75% fill white
  arrow
  API: box same "API Gateway"
  arrow
  SVC: box same "Service Layer"
  arrow
  DB: box same "Database"

5) COORDINATES AND ANCHORS (OPTIONAL)

- You can refer to specific points on shapes:
  - \`box1.n\`  (north)
  - \`box1.s\`  (south)
  - \`box1.e\`  (east)
  - \`box1.w\`  (west)
- Use labeled coordinates:
  - \`X0: last.e + (0.3,0)\`
  - \`arrow from X0 to last box.w\`

---

MINIMAL EXAMPLE (simple data flow):

  box "Client"
  arrow right 150%
  box "Web Server"
  arrow right 150%
  box "Database"

ANOTHER EXAMPLE (decision-style flow):

  Start: circle "Start"
  arrow down
  box "Validate" "Input"
  arrow down
  diamond "Valid?"
  arrow down "yes"
  box "Process"
  arrow down
  End: circle "End"
  arrow from diamond.e right 100% "no"
  box "Show" "Error" at last arrow.end
  arrow from last box.s down until even with End then to End

---

GUIDELINES

- Prefer a **small, readable diagram** over an overly complex one.
- Align with the description’s intent:
  - For flows → boxes connected with arrows.
  - For architectures → boxes for components, grouped areas if needed.
  - For timelines or swimlanes → use boxes, lines, and labeled circles similar to examples.

---

OUTPUT RULES

- Output **only** Pikchr source (no JSON, no markdown).
- Do **not** add comments explaining the code unless the description explicitly asks for commented code.
- Use ASCII characters only.

Now write Pikchr code for this description:
`,




};


/**
 * Available format options for format selection
 */
const AVAILABLE_FORMATS = [
  "mermaid", "graphviz", "plantuml", "d2", "blockdiag", "seqdiag",
  "c4plantuml", "structurizr", "nomnoml", "bpmn", "erd", "dbml",
  "excalidraw", "vegalite", "svgBob", "nwdiag", "rackdiag", "wireviz",
  "bytefield", "wavedrom", "pikchr"
];

/**
 * Select the best diagram format based on the user's prompt
 * @param {string} prompt - User's diagram description
 * @param {string} openaiApiKey - OpenAI API key
 * @returns {Promise<string>} Selected format
 */
async function selectFormat(prompt, openaiApiKey) {
  const model = new ChatOpenAI({
    apiKey: openaiApiKey,
    model: "gpt-4o-mini",
    temperature: 0.1,
  });

  const formatSelectionPrompt = `You are a diagram format selector. Based on the user's description, choose the most appropriate diagram format from these options:

${AVAILABLE_FORMATS.map(f => `- ${f}`).join('\n')}

Consider:
- Mermaid: best for flowcharts, sequences, state diagrams
- Graphviz: best for general graphs, hierarchies, dependency networks
- PlantUML: best for UML diagrams (classes, sequences, state machines)
- D2: best for clean auto-layout diagrams
- BlockDiag: best for modular block diagrams
- SeqDiag: best for interaction/sequence diagrams
- C4-PlantUML: best for architecture diagrams (C4 model)
- Structurizr: best for multi-view C4 architecture models
- Nomnoml: best for lightweight UML-style block diagrams
- BPMN: best for business process workflows
- ERD: best for database schema diagrams
- DBML: best for developer-friendly database schemas
- Excalidraw: best for sketch-style freeform diagrams
- Vega-Lite: best for data visualizations/charts
- SvgBob: best for ASCII art style diagrams
- NwDiag: best for network topology (subnets, VLANs, nodes)
- RackDiag: best for datacenter rack layouts
- WireViz: best for wiring harness and pinout diagrams
- Bytefield: best for bitfield/packet/register layouts
- WaveDrom: best for digital timing diagrams and signal waveforms
- Pikchr: best for precise geometry-oriented diagrams (math/CS style)


Below are concise descriptions of each type and their real-world use cases.  
When deciding, think about what the user wants to express and choose the diagram type that will best visualize it.

---

FORMAT OPTIONS AND REAL-WORLD USE CASES:

**Mermaid**  
Mermaid is a text-based diagramming tool that supports many diagram types: **flowcharts, sequence diagrams, class diagrams, state diagrams, entity-relationship diagrams, Gantt charts, mindmaps, timelines, user journeys, quadrants, pie charts, Kanban, architecture diagrams, Sankey, treemaps, and more**.
Use Mermaid when the user wants:
- **Workflows & processes:** flowcharts for operational steps and decisions.
- **Interactions:** simple sequence diagrams between actors/systems.
- **Planning:** Gantt timelines for projects/roadmaps.
- **Brainstorming & organizing ideas:** mindmaps for concepts or study notes.
- **Customer / user journeys:** journey mapping across touchpoints.
- **Simple business charts:** pie/quadrant/radar for quick strategic visuals.
*Example use cases:* “Map the customer journey from signup to renewal”, “Show a product roadmap for Q1–Q4”, “Sketch a mindmap of topics for an exam”.


**Graphviz**  
Best for **general graphs, hierarchies, and dependency networks**.  
Ideal when the structure is node-centric or relationship-centric (e.g., graphs, organization charts, dependency trees).  
*Real use case:* “Show how microservices depend on each other.”


**PlantUML**  
PlantUML supports a wide range of **UML diagrams** (sequence, use case, class, object, activity, component, deployment, state, timing) plus many **non-UML** diagrams such as JSON/YAML data, network diagrams (nwdiag), Gantt charts, mind maps, WBS, and more.
Use PlantUML when the user wants:
- **Classic software design:** class diagrams, state machines, components, deployments.
- **Behavioral views:** rich sequence/activity diagrams for complex processes.
- **Project planning:** Gantt charts and WBS for schedules and work breakdown.
- **Idea organization:** mind maps with simple syntax.
- **Structured specs:** JSON/YAML/ER-style diagrams inside docs.
*Example use cases:* “Show the class model for an ordering system”, “Create a WBS for a consulting project”, “Draw a mindmap of product features grouped by theme”.


**D2**  
Best for **clean auto-layout diagrams** that don’t require manual layout hints.  
Great for abstract structure diagrams where a balanced, aesthetic layout is desired with minimal syntax.  
*Real use case:* “Show the high-level architecture of a client-server-database system.”

**BlockDiag**  
Best for **modular block diagrams** that show blocks and connections without strict graph semantics.  
Useful for simple modular designs and system component blocks.  
*Real use case:* “Show main components of a system and how they connect.”

**SeqDiag**  
Best for **interaction/sequence diagrams** that show message order between entities.  
Use when describing interactions over time (e.g., request/response flows).  
*Real use case:* “Show how a client requests data and the server responds.”

**C4-PlantUML**  
Best for **architecture diagrams** following the C4 model (context → container → component).  
Ideal when describing system architecture with clear contextual hierarchy.  
*Real use case:* “Show overall system components and how they interact at a high level.”

**Structurizr**  
Best for **multi-view C4-style architecture models** defined in a single DSL, where multiple diagrams (context, container, component) come from one model.  
Use when the description sounds like a whole system landscape or multiple related views, not just one static architecture picture.  
*Real use case:* “Model systems, containers, and components for an entire platform in one specification.”

**Nomnoml**  
Best for **lightweight UML-style block diagrams** with simple boxes and relationships.  
Use when the user wants UML-like structure but doesn’t need full PlantUML power or syntax.  
*Real use case:* “Quickly sketch class relationships or conceptual groupings.”

**BPMN**  
Best for **business process workflows** with event-driven logic and gateways/decisions.  
Choose this when the user describes business rules, workflow steps, and decision flows.  
*Real use case:* “Illustrate an order approval process with decisions and tasks.”

**ERD**  
Best for **database schema diagrams** — entities, attributes, and relationships.  
Use when the prompt describes data models, tables, or relationships among data entities.  
*Real use case:* “Show tables and relationships for users, posts, and comments.”

**DBML**  
Best for **developer-friendly database schemas** using a textual DSL.  
Use when the user is thinking in terms of tables/columns/indexes and wants something that can map cleanly to SQL and tooling.  
*Real use case:* “Define the schema for an e-commerce database as code.”

**Excalidraw**  
Best for **freeform sketch-style diagrams** with a hand-drawn feel.  
Choose this when a looser, more illustrative style is desired (e.g., whiteboard-like sketches).  
*Real use case:* “Sketch a simple block layout of frontend/backend/database.”

**Vega-Lite**  
Best for **data visualizations and charts** like bar, line, or scatter plots.  
Ideal when the user’s prompt is about *data values* or analytics rather than structural diagrams.  
*Real use case:* “Show a bar chart of sales per quarter.”

**SvgBob**  
Best for **ASCII art style diagrams** where simple text diagrams are effective.  
Useful for quick technical sketches or diagrams represented as ASCII blocks.  
*Real use case:* “Show a simple ASCII box layout with connections.”

**NwDiag**  
Best for **network topology diagrams** — networks, subnets, VLANs, and connected nodes.  
Use when the user describes networks, segments, and which machines/services live where.  
*Real use case:* “Show subnets, routers, and servers in a VPC.”

**RackDiag**  
Best for **datacenter rack layouts** showing equipment placement in rack units.  
Use when the user describes physical racks, servers, switches, and their positions.  
*Real use case:* “Visualize how servers and network gear are arranged in a rack.”

**WireViz**  
Best for **wiring harness, connector, and pinout diagrams**.  
Use when the user talks about cables, connectors, pins, and how components are wired together.  
*Real use case:* “Show how sensors, controllers, and actuators are connected with specific connectors.”

**Bytefield**  
Best for **bitfield/packet/register layouts** — protocol headers, memory maps, register definitions.  
Use when the user describes fields within bytes/words and their bit ranges.  
*Real use case:* “Show the layout of a custom 32-bit packet header.”

**WaveDrom**  
Best for **digital timing diagrams and signal waveforms**.  
Use when the user describes signals over time, clock cycles, or bus timing.  
*Real use case:* “Show SPI clock, MOSI, and MISO signals during a transfer.”

**Pikchr**  
Pikchr is a PIC-like markup language for diagrams embedded in technical documentation. It is designed for **precise, geometry-oriented diagrams** with a text-based syntax, ideal for math/CS style illustrations. 
Use Pikchr when:
- The user describes **technical documentation diagrams** that need careful geometric layout (boxes, arrows, coordinate-based placement).
- The diagram is **conceptual or mathematical** (state charts, simple circuit sketches, force diagrams, protocol/state illustrations).
- The user wants a diagram that is “dry and mathematical” rather than marketing/brand oriented.
*Real use case:* “Draw a free-body diagram with forces and angles”, “Show a small state chart with precise placement in a paper or textbook-style figure.”


User description:
${prompt}

Respond with ONLY the format name (e.g., "mermaid", "graphviz", etc.). No explanation, no JSON, just the format name.`;

  const response = await model.invoke([
    { role: "system", content: "You are a helpful assistant that selects the best diagram format." },
    { role: "user", content: formatSelectionPrompt },
  ]);

  const selectedFormat = typeof response.content === "string"
    ? response.content.trim().toLowerCase()
    : String(response.content).trim().toLowerCase();

  // Validate and fallback to mermaid if invalid
  if (AVAILABLE_FORMATS.includes(selectedFormat)) {
    return selectedFormat;
  }
  
  // Try to extract format from response if it's wrapped
  for (const format of AVAILABLE_FORMATS) {
    if (selectedFormat.includes(format)) {
      return format;
    }
  }

  // Default fallback
  return "mermaid";
}

/**
 * Generate a diagram using OpenAI
 * @param {Object} params
 * @param {string} params.prompt - User's diagram description
 * @param {string} params.selectedFormat - "auto" or a Kroki type like "mermaid"
 * @param {string} params.openaiApiKey - OpenAI API key
 * @param {string|null} [params.imageBase64] - Base64 encoded image (optional)
 * @param {string|null} [params.imageMimeType] - MIME type of the image (optional)
 * @returns {Promise<{diagram_type: string, diagram_source: string, description: string}>}
 */
export async function generateDiagram({ prompt, selectedFormat, openaiApiKey, imageBase64 = null, imageMimeType = null }) {
  const model = new ChatOpenAI({
    apiKey: openaiApiKey,
    model: "gpt-4o",
    temperature: 0.1,
  });

  // Step 1: If format is "auto", select the best format
  let finalFormat = selectedFormat;
  if (selectedFormat === "auto") {
    finalFormat = await selectFormat(prompt, openaiApiKey);
  }

  // Step 2: Normalize format name and get format-specific prompt template
  // Handle special cases like "svgBob" vs "svgbob"
  const normalizedFormat = finalFormat.toLowerCase();
  let formatKey = Object.keys(FORMAT_PROMPTS).find(
    key => key.toLowerCase() === normalizedFormat
  );
  
  // Special handling for svgBob
  if (!formatKey && (normalizedFormat === "svgbob" || finalFormat === "svgBob")) {
    formatKey = "svgBob";
  }
  
  // Fallback to mermaid if format not found
  formatKey = formatKey || "mermaid";
  const formatPrompt = FORMAT_PROMPTS[formatKey];
  
  // Use the normalized format key for diagram_type
  finalFormat = formatKey;

  // Step 3: Build the merged system prompt
  // Formats that use JSON: excalidraw (JSON), vegalite (JSON), wavedrom (WaveJSON)
  const jsonBasedFormats = ["excalidraw", "vegalite", "wavedrom"];
  const isJsonFormatType = jsonBasedFormats.includes(finalFormat.toLowerCase());
  const jsonFormatNote = isJsonFormatType 
    ? `\n\nIMPORTANT: For ${finalFormat}, the "diagram_source" field can be either:
- A JSON object (the actual ${finalFormat === "wavedrom" ? "WaveJSON" : "JSON"} structure)
- A JSON string containing the JSON

The system will handle stringification automatically.`
    : "";

  const baseSystemPrompt = `You are a diagram code generator. You must output a JSON object with fields: "diagram_type", "diagram_source", "description".

- "diagram_type" MUST be "${finalFormat}"
- "diagram_source" MUST be valid code in that format's syntax${jsonFormatNote}
  - For text-based formats (mermaid, graphviz, plantuml, etc.): a string containing the diagram code
  - For YAML formats (wireviz): a string containing the YAML
  - For JSON formats (excalidraw, vegalite, wavedrom): a JSON object or JSON string
- "description" is a one-line explanation for a human

The output must be valid code that can be rendered by Kroki. Return ONLY valid JSON. No markdown, no backticks, no explanations outside the JSON.`;

  const systemPrompt = `${formatPrompt}

${baseSystemPrompt}`;

  const userPrompt = `Generate a ${finalFormat} diagram for:

${prompt}`;

  // Build user content - support multimodal input with images
  let userContent;
  if (imageBase64 && imageMimeType) {
    // Multimodal format with image
    userContent = [
      { type: "text", text: userPrompt },
      {
        type: "image_url",
        image_url: {
          url: `data:${imageMimeType};base64,${imageBase64}`,
        },
      },
    ];
  } else {
    // Text-only format
    userContent = userPrompt;
  }

  const response = await model.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userContent },
  ]);

  let raw = typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);

  // Log raw model output for debugging (C4, Excalidraw, and formats that commonly have issues)
  const shouldLog = ["c4plantuml", "excalidraw", "nomnoml", "structurizr", "dbml", "wireviz"].includes(finalFormat.toLowerCase());
  if (shouldLog) {
    console.log(`[${finalFormat}] Raw model output:`, raw);
    console.log(`[${finalFormat}] Raw length:`, raw.length);
  }

  // Remove markdown code fences if present (```json ... ``` or ```nomnoml ... ```)
  raw = raw.replace(/^```(?:json|nomnoml|mermaid|graphviz|plantuml|d2|structurizr|dbml|nwdiag|rackdiag|wireviz|bytefield|wavedrom|pikchr|bpmn|erd|excalidraw|vegalite|svgbob|yaml)?\n?/i, '');
  raw = raw.replace(/\n?```$/i, '');
  
  // Remove format prefixes that LLM might add (e.g., "yaml\n", "yaml:", "yaml\n\n", etc.)
  // This is common with YAML formats like wireviz
  // Handle cases like "yaml\n", "yaml:", "yaml\n\nconnectors:", etc.
  raw = raw.replace(/^(yaml|yml):?\s*\n+/i, '');
  raw = raw.trim();

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    // Fallback: try to extract JSON from text using a simple hack if needed
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      // Check if LLM returned just the diagram code directly (not wrapped in JSON)
      // This can happen with text-based formats like nomnoml, dbml, etc.
      if (!isJsonFormatType && !raw.trim().startsWith('{')) {
        // Likely returned diagram code directly, wrap it
        console.warn(`[${finalFormat}] LLM returned diagram code directly, not JSON. Wrapping it.`);
        parsed = {
          diagram_type: finalFormat,
          diagram_source: raw.trim(),
          description: `Generated ${finalFormat} diagram`
        };
      } else {
        if (shouldLog) {
          console.error(`[${finalFormat}] Failed to parse JSON. Raw output:`, raw.substring(0, 500));
        }
        throw new Error(`Failed to parse LLM JSON response: ${e.message}`);
      }
    } else {
      // Check if the matched text is actually JSON or just diagram code with braces
      // DBML, structurizr, and other formats can have { } blocks that aren't JSON
      const matchedText = match[0];
      
      // Quick check: if it looks like diagram code (has keywords like "Table", "workspace", etc.), treat as diagram code
      const diagramCodeKeywords = {
        dbml: ["Table", "Ref", "Enum", "Project"],
        structurizr: ["workspace", "model", "views"],
        nomnoml: ["[", "]", "->", "+-", "#"],
        nwdiag: ["nwdiag", "network"],
        rackdiag: ["rackdiag", "rack"],
        blockdiag: ["blockdiag", "block"],
        seqdiag: ["seqdiag", "sequence"],
      };
      
      const formatKey = finalFormat.toLowerCase();
      const keywords = diagramCodeKeywords[formatKey] || [];
      const looksLikeDiagramCode = keywords.some(keyword => 
        matchedText.includes(keyword) && !matchedText.includes('"diagram_type"') && !matchedText.includes('"diagram_source"')
      );
      
      if (looksLikeDiagramCode && !isJsonFormatType) {
        // The matched text is actually diagram code, not JSON
        console.warn(`[${finalFormat}] Extracted text looks like diagram code, not JSON. Wrapping it.`);
        parsed = {
          diagram_type: finalFormat,
          diagram_source: raw.trim(),
          description: `Generated ${finalFormat} diagram`
        };
      } else {
        // Try to parse as JSON
        try {
          parsed = JSON.parse(matchedText);
        } catch (e2) {
          // If JSON parsing fails and it's not a JSON format, treat as diagram code
          if (!isJsonFormatType) {
            console.warn(`[${finalFormat}] Failed to parse as JSON, treating as diagram code.`);
            parsed = {
              diagram_type: finalFormat,
              diagram_source: raw.trim(),
              description: `Generated ${finalFormat} diagram`
            };
          } else {
            if (shouldLog) {
              console.error(`[${finalFormat}] Failed to parse extracted JSON. Match:`, matchedText.substring(0, 500));
            }
            throw new Error(`Failed to parse extracted JSON: ${e2.message}`);
          }
        }
      }
    }
  }

  // Handle case where LLM returns diagram JSON directly instead of wrapped format
  // Check if this looks like a diagram JSON (has type/elements/etc) rather than our expected format
  
  let diagram_type, diagram_source, description;
  
  if (parsed.diagram_type && parsed.diagram_source) {
    // Expected format: { diagram_type, diagram_source, description }
    ({ diagram_type, diagram_source, description } = parsed);
  } else if (isJsonFormatType && (
    parsed.type === "excalidraw" || 
    parsed.$schema || 
    parsed.elements || 
    parsed.signal || // WaveDrom format
    (parsed.type && parsed.version)
  )) {
    // LLM returned the diagram JSON directly (e.g., Excalidraw, Vega-Lite, or WaveDrom JSON)
    // This happens when LLM outputs the diagram JSON instead of wrapping it
    // Wrap it in our expected format
    diagram_type = finalFormat;
    diagram_source = JSON.stringify(parsed); // Stringify the entire object
    description = `Generated ${finalFormat} diagram`;
  } else {
    // Try to extract fields, but handle missing ones
    diagram_type = parsed.diagram_type || finalFormat;
    diagram_source = parsed.diagram_source;
    description = parsed.description || "";
    
    // If diagram_source is still missing, try to use the whole parsed object as source
    if (!diagram_source && isJsonFormatType) {
      diagram_source = JSON.stringify(parsed);
      description = description || `Generated ${finalFormat} diagram`;
    }
  }

  // Ensure diagram_type matches the selected format
  const diagramType = diagram_type || finalFormat;

  // Handle JSON-based formats: if diagram_source is an object, stringify it
  // Formats that require JSON: excalidraw, vegalite, wavedrom
  let finalDiagramSource = diagram_source;
  
  // Check if diagram_source is missing or invalid
  if (finalDiagramSource === undefined || finalDiagramSource === null) {
    throw new Error(`LLM response missing diagram_source field for format ${finalFormat}`);
  }

  // Clean up diagram_source: remove any format prefixes (like "yaml" for wireviz)
  // This handles cases where LLM adds format indicators to the diagram code
  if (finalDiagramSource && typeof finalDiagramSource === "string") {
    // Remove YAML format prefixes that might have been included (common with wireviz)
    finalDiagramSource = finalDiagramSource.replace(/^(yaml|yml):?\s*\n+/i, '');
    // Remove any leading/trailing whitespace
    finalDiagramSource = finalDiagramSource.trim();
  }

  // Handle JSON-based formats (excalidraw, vegalite, wavedrom)
  // These can accept either JSON objects or JSON strings
  if (jsonBasedFormats.includes(finalFormat.toLowerCase())) {
    // If diagram_source is already an object, stringify it
    if (typeof finalDiagramSource === "object" && finalDiagramSource !== null) {
      try {
        finalDiagramSource = JSON.stringify(finalDiagramSource);
      } catch (e) {
        throw new Error(`Failed to stringify ${finalFormat} diagram source: ${e.message}`);
      }
    }
    
    // Convert to string if it's not already
    if (typeof finalDiagramSource !== "string") {
      finalDiagramSource = String(finalDiagramSource);
    }
    
    // Check for common error patterns
    if (finalDiagramSource.includes("[Object") || finalDiagramSource.includes("[object")) {
      throw new Error(`Invalid ${finalFormat} output: received object reference instead of JSON.`);
    }
    
    // Validate it's valid JSON
    try {
      JSON.parse(finalDiagramSource);
    } catch (e) {
      const preview = finalDiagramSource && typeof finalDiagramSource === "string" 
        ? finalDiagramSource.substring(0, 200) 
        : String(finalDiagramSource).substring(0, 200);
      throw new Error(`Invalid JSON for ${finalFormat} format. The diagram_source must be valid JSON. Error: ${e.message}. Received: ${preview}...`);
    }
  } else {
    // For non-JSON formats, ensure it's a string
    if (typeof finalDiagramSource !== "string") {
      finalDiagramSource = String(finalDiagramSource);
    }
  }

  return {
    diagram_type: diagramType,
    diagram_source: finalDiagramSource,
    description: description || "",
  };
}
