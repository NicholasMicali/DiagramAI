# DiagramAI

> Transform natural language descriptions into beautiful diagrams using AI

DiagramAI is a modern web application that leverages OpenAI's GPT models to generate diagrams from text descriptions. Simply describe what you want to visualize, and the AI will create the diagram code in your preferred format, rendered instantly via [Kroki](https://kroki.io).

## Features

- **AI-Powered Generation**: Uses OpenAI GPT models to convert natural language into diagram code
- **20+ Diagram Formats**: Support for Mermaid, PlantUML, Graphviz, D2, and many more
- **Visual Rendering**: Automatic rendering using Kroki's diagram-as-a-service
- **Image Reference**: Upload reference images to guide the AI in creating your diagram
- **Live Editing**: Edit the generated diagram code and re-render instantly
- **AI Error Fixing**: Automatically fix syntax errors with AI assistance
- **Export**: Download your diagrams as SVG files
- **Smart Format Selection**: Auto-select the best diagram format for your prompt
- **Responsive Design**: Modern, mobile-friendly interface built with React and Tailwind CSS

## Quick Start

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)
- An OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/DiagramAI.git
cd DiagramAI
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory. You can preview the production build with:

```bash
npm run preview
```

## Usage

1. **Enter your OpenAI API key** in the configuration section
2. **Select a diagram format** (or use "Auto-select" for automatic format detection)
3. **Describe your diagram** in natural language (e.g., "A flowchart showing user authentication process")
4. **Optionally upload a reference image** to guide the AI
5. **Click "Generate"** to create your diagram
6. **Edit the code** if needed and click "Re-render" to see changes
7. **Download** your diagram as an SVG file

### Example Prompts

- "A sequence diagram showing a user logging into a system"
- "A database ERD for an e-commerce platform with users, products, and orders"
- "A C4 architecture diagram for a microservices application"
- "A network topology diagram with routers, switches, and servers"

## Supported Diagram Formats

### General / Structure
- **Mermaid** - Flowcharts, sequence diagrams, state diagrams
- **Graphviz** - General graph visualization
- **D2** - Modern diagram language with auto-layout
- **Nomnoml** - Lightweight UML diagrams
- **Pikchr** - Geometric and mathematical diagrams
- **Svgbob** - ASCII art style diagrams

### UML / Software
- **PlantUML** - Comprehensive UML diagrams
- **C4-PlantUML** - C4 model architecture diagrams
- **Structurizr** - C4 DSL architecture diagrams

### Blockdiag Family
- **BlockDiag** - Block diagrams
- **SeqDiag** - Sequence diagrams
- **NwDiag** - Network topology diagrams
- **RackDiag** - Rack layout diagrams

### Process / Business
- **BPMN** - Business Process Model and Notation

### Data / DB
- **ERD** - Entity Relationship Diagrams
- **DBML** - Database Markup Language

### Sketch / Whiteboard
- **Excalidraw** - Hand-drawn style diagrams

### Data Viz
- **Vega-Lite** - Statistical charts and visualizations

### Hardware / Infra
- **WireViz** - Wiring diagrams and pinouts
- **Bytefield** - Bit and packet layout diagrams
- **WaveDrom** - Digital timing diagrams

## Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **AI Integration**: OpenAI GPT (via LangChain)
- **Diagram Rendering**: Kroki API
- **Form Handling**: React Hook Form

## Project Structure

```
DiagramAI/
├── src/
│   ├── components/
│   │   └── ui/          # Reusable UI components
│   ├── lib/
│   │   └── utils.js     # Utility functions
│   ├── App.jsx          # Main application component
│   ├── graph.js         # AI diagram generation logic
│   ├── kroki.js         # Kroki API integration
│   └── main.jsx         # Application entry point
├── public/              # Static assets
└── package.json         # Dependencies and scripts
```

## Privacy & Security

- Your OpenAI API key is stored locally in your browser and never sent to any server except OpenAI's API
- All diagram generation happens client-side using your API key
- No data is stored or logged on any external servers
- Reference images are processed locally and sent only to OpenAI for diagram generation

## Contributing

Contributions are welcome! This is an early version of the project, and we'd love your help to make it better.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

## Known Issues

- Some diagram formats may have rendering limitations depending on Kroki's support
- Large diagrams may take longer to generate
- Error messages are truncated for better UX (full errors available in browser console)

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- [Kroki](https://kroki.io) for providing diagram rendering services
- [OpenAI](https://openai.com) for the GPT models
- All the diagram format creators and maintainers

## Contact

For questions, suggestions, or issues, please open an issue on GitHub.

---

**Note**: This is the initial version (v0.0.0) of DiagramAI. The project is actively being developed and improved.
