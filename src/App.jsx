import { useState, useEffect } from 'react'
import { generateDiagram } from './graph'
import { getKrokiUrl } from './kroki'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
} from '@/components/ui/select'
import { Sparkles, Eye, Code2, Upload, X, Download, Loader2, AlertCircle } from 'lucide-react'

function App() {
  const [apiKey, setApiKey] = useState("")
  const [prompt, setPrompt] = useState("")
  const [selectedFormat, setSelectedFormat] = useState("auto")

  const [diagramType, setDiagramType] = useState(null)
  const [diagramSource, setDiagramSource] = useState("")
  const [description, setDescription] = useState("")
  const [krokiUrl, setKrokiUrl] = useState(null)
  const [diagramImageUrl, setDiagramImageUrl] = useState(null)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [errorDetails, setErrorDetails] = useState(null) // Store error message and response body
  const [uploadedImage, setUploadedImage] = useState(null) // Store uploaded image file
  const [imagePreview, setImagePreview] = useState(null) // Store image preview URL
  const [showCode, setShowCode] = useState(false) // For mobile code editor toggle

  // Cleanup blob URLs on unmount or when diagram changes
  useEffect(() => {
    return () => {
      if (diagramImageUrl) {
        URL.revokeObjectURL(diagramImageUrl)
      }
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [diagramImageUrl, imagePreview])

  /**
   * Convert image file to base64
   * @param {File} file - Image file
   * @returns {Promise<string>} Base64 string
   */
  const imageToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        // Remove data:image/...;base64, prefix
        const base64 = reader.result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  /**
   * Handle image file upload
   * @param {Event} e - File input event
   */
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate it's an image
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image file is too large. Maximum size is 10MB.')
      return
    }

    try {
      setUploadedImage(file)
      // Create preview
      const previewUrl = URL.createObjectURL(file)
      setImagePreview(previewUrl)
      setError(null)
    } catch (e) {
      console.error('Error processing image:', e)
      setError('Failed to process image file.')
    }
  }

  /**
   * Remove uploaded image
   */
  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setUploadedImage(null)
    setImagePreview(null)
  }

  /**
   * Truncate error message to first 1-2 lines for display
   * @param {string} errorMessage - Full error message
   * @returns {string} Truncated error message
   */
  const truncateErrorMessage = (errorMessage) => {
    if (!errorMessage) return ""
    
    // Extract the most important error line (usually the first meaningful line)
    const lines = errorMessage.split('\n').filter(line => line.trim())
    
    if (lines.length === 0) {
      return errorMessage.substring(0, 120) + (errorMessage.length > 120 ? "..." : "")
    }
    
    // Find the first line that looks like an error message (contains "Error", "line", etc.)
    let firstErrorLine = lines.find(line => 
      /error|line|column|syntax|parse|scanner/i.test(line)
    ) || lines[0]
    
    // If first line is very long, truncate it
    if (firstErrorLine.length > 120) {
      return firstErrorLine.substring(0, 120) + "..."
    }
    
    // If we have a second line and total is under 200 chars, include it
    if (lines.length > 1) {
      const secondLine = lines[1]
      const combined = `${firstErrorLine} ${secondLine}`
      if (combined.length <= 200) {
        return combined
      }
    }
    
    return firstErrorLine
  }

  // Format groups for organized dropdown
  const formatGroups = [
    {
      label: null, // Special group for auto-select
      formats: [
        { value: "auto", label: "Auto-select (best for your prompt)" },
      ],
    },
    {
      label: "General / Structure",
      formats: [
        { value: "mermaid", label: "Mermaid (flow & state diagrams)" },
        { value: "graphviz", label: "Graphviz (general graphs)" },
        { value: "d2", label: "D2 (neat auto-layout diagrams)" },
        { value: "nomnoml", label: "Nomnoml (lightweight UML blocks)" },
        { value: "pikchr", label: "Pikchr (geometric / math diagrams)" },
        { value: "svgBob", label: "Svgbob (ASCII art style)" },
      ],
    },
    {
      label: "UML / Software",
      formats: [
        { value: "plantuml", label: "PlantUML (UML diagrams)" },
        { value: "c4plantuml", label: "C4-PlantUML (architecture views)" },
        { value: "structurizr", label: "Structurizr (C4 DSL architecture)" },
      ],
    },
    {
      label: "Blockdiag Family",
      formats: [
        { value: "blockdiag", label: "BlockDiag (modular)" },
        { value: "seqdiag", label: "SeqDiag (interactions)" },
        { value: "nwdiag", label: "NwDiag (network topology)" },
        { value: "rackdiag", label: "RackDiag (rack layouts)" },
      ],
    },
    {
      label: "Process / Business",
      formats: [
        { value: "bpmn", label: "BPMN (business processes)" },
      ],
    },
    {
      label: "Data / DB",
      formats: [
        { value: "erd", label: "ERD (data models)" },
        { value: "dbml", label: "DBML (database schemas)" },
      ],
    },
    {
      label: "Sketch / Whiteboard",
      formats: [
        { value: "excalidraw", label: "Excalidraw (sketch style)" },
      ],
    },
    {
      label: "Data Viz",
      formats: [
        { value: "vegalite", label: "Vega-Lite (charts)" },
      ],
    },
    {
      label: "Hardware / Infra",
      formats: [
        { value: "wireviz", label: "WireViz (wiring & pinouts)" },
        { value: "bytefield", label: "Bytefield (bit/packet layouts)" },
        { value: "wavedrom", label: "WaveDrom (digital timing diagrams)" },
      ],
    },
  ]

  // Flattened list for finding format labels (used in other parts of the code)
  const supportedFormats = formatGroups.flatMap(group => group.formats)

  const handleFixError = async () => {
    if (!errorDetails || !diagramSource) {
      setError("Cannot fix error: missing error details or diagram source.")
      return
    }

    setError(null)
    setIsLoading(true)
    
    // Extract key error information - focus on the most important parts
    const errorMessage = errorDetails.message || ""
    
    // Extract line/column numbers and key error phrases
    const lineMatch = errorMessage.match(/line (\d+)(?:, column (\d+))?/i)
    const errorTypeMatch = errorMessage.match(/(ScannerError|SyntaxError|Error \d+):\s*(.+?)(?:\n|$)/i)
    const keyPhrase = errorTypeMatch ? errorTypeMatch[2] : errorMessage.split('\n')[0]
    
    // Get first 3-4 lines of error for context
    const errorLines = errorMessage.split('\n').filter(line => line.trim())
    const errorSummary = errorLines.slice(0, 4).join('\n')
    
    // Build a more detailed and structured prompt
    const errorContext = `Fix this ${diagramType} diagram code error.

THE ERROR:
${errorSummary}
${lineMatch ? `\nError location: Line ${lineMatch[1]}${lineMatch[2] ? `, Column ${lineMatch[2]}` : ''}` : ''}
${keyPhrase ? `\nError type: ${keyPhrase.substring(0, 200)}` : ''}

THE CURRENT (BROKEN) CODE:
\`\`\`
${diagramSource}
\`\`\`

YOUR TASK:
1. Read the error message carefully. Identify:
   - The exact line and column where the error occurs
   - What syntax rule was violated
   - What the correct syntax should be

2. Fix ONLY the problematic part while keeping the rest of the diagram intact.

3. Common issues to watch for:
   - Format prefixes (remove "yaml", "---", etc. if present)
   - Incorrect indentation (especially for YAML formats)
   - Missing or extra brackets, braces, or quotes
   - Invalid characters or syntax for this format
   - Line/column mismatches (check the exact location mentioned)

4. Generate the CORRECTED code that:
   - Fixes the specific error at the mentioned location
   - Keeps all other parts of the diagram unchanged
   - Follows ${diagramType} syntax rules exactly
   - Has NO format prefixes or headers
   - Starts directly with valid ${diagramType} code

Return your response as JSON:
{
  "diagram_type": "${diagramType}",
  "diagram_source": "<the corrected code>",
  "description": "Fixed: [brief description of what was fixed]"
}`

    try {
      if (!apiKey.trim()) {
        throw new Error("Please provide your OpenAI API key.")
      }

      // Convert image to base64 if present
      let imageBase64 = null
      if (uploadedImage) {
        try {
          imageBase64 = await imageToBase64(uploadedImage)
        } catch (e) {
          throw new Error(`Failed to process image: ${e.message}`)
        }
      }

      const result = await generateDiagram({
        prompt: errorContext,
        selectedFormat: diagramType || selectedFormat,
        openaiApiKey: apiKey,
        imageBase64: imageBase64,
        imageMimeType: uploadedImage?.type || null,
      })

      const dt = result?.diagram_type || diagramType || selectedFormat
      const ds = result?.diagram_source || ""

      if (!dt || !ds || typeof ds !== "string") {
        throw new Error("LLM did not return a valid diagram_type or diagram_source.")
      }

      // Validate diagram type is supported
      const validTypes = supportedFormats.map(f => f.value)
      const finalType = validTypes.includes(dt) ? dt : "mermaid"

      setDiagramType(finalType)
      setDiagramSource(ds)
      setDescription(result?.description || "")

      // Ensure we have valid values before calling getKrokiUrl
      if (!finalType || !ds || ds.trim().length === 0) {
        throw new Error("Cannot generate Kroki URL: missing diagram type or source.")
      }

      const url = getKrokiUrl(finalType, ds)
      setKrokiUrl(url)
      
      // Fetch and validate the Kroki response
      await fetchKrokiDiagram(url, finalType)
    } catch (e) {
      console.error(e)
      setError(e.message || "Something went wrong while fixing the error.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerate = async () => {
    setError(null)
    setErrorDetails(null)
    setIsLoading(true)
    try {
      if (!apiKey.trim()) {
        throw new Error("Please provide your OpenAI API key.")
      }
      if (!prompt.trim()) {
        throw new Error("Please write a prompt for your diagram.")
      }

      // Convert image to base64 if present
      let imageBase64 = null
      if (uploadedImage) {
        try {
          imageBase64 = await imageToBase64(uploadedImage)
        } catch (e) {
          throw new Error(`Failed to process image: ${e.message}`)
        }
      }

      const result = await generateDiagram({
        prompt,
        selectedFormat,
        openaiApiKey: apiKey,
        imageBase64: imageBase64,
        imageMimeType: uploadedImage?.type || null,
      })

      const dt = result?.diagram_type || selectedFormat
      const ds = result?.diagram_source || ""

      if (!dt || !ds || typeof ds !== "string") {
        throw new Error("LLM did not return a valid diagram_type or diagram_source.")
      }

      // Validate diagram type is supported
      const validTypes = supportedFormats.map(f => f.value)
      const finalType = validTypes.includes(dt) ? dt : "mermaid"

      setDiagramType(finalType)
      setDiagramSource(ds)
      setDescription(result?.description || "")

      // Ensure we have valid values before calling getKrokiUrl
      if (!finalType || !ds || ds.trim().length === 0) {
        throw new Error("Cannot generate Kroki URL: missing diagram type or source.")
      }

      const url = getKrokiUrl(finalType, ds)
      setKrokiUrl(url)
      
      // Fetch and validate the Kroki response
      await fetchKrokiDiagram(url, finalType)
    } catch (e) {
      console.error(e)
      setError(e.message || "Something went wrong.")
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Fetch Kroki response and handle errors
   * @param {string} url - Kroki URL
   * @param {string} format - Diagram format (for logging)
   */
  const fetchKrokiDiagram = async (url, format) => {
    // Cleanup previous blob URL if it exists
    if (diagramImageUrl) {
      URL.revokeObjectURL(diagramImageUrl)
      setDiagramImageUrl(null)
    }
    
    // Clear previous error details
    setErrorDetails(null)

    try {
      const response = await fetch(url)
      const contentType = response.headers.get("content-type") || ""
      const text = await response.text()
      
      // Check if response is SVG (success) or error
      if (contentType.includes("image/svg+xml")) {
        // Check if it's a valid SVG or an error SVG
        if (text.trim().startsWith("<?xml") || text.trim().startsWith("<svg")) {
          // Valid SVG - create blob URL
          const blob = new Blob([text], { type: "image/svg+xml" })
          const blobUrl = URL.createObjectURL(blob)
          setDiagramImageUrl(blobUrl)
          setError(null)
          setErrorDetails(null)
        } else {
          // Error in SVG format
          const shouldLog = ["c4plantuml", "excalidraw"].includes(format?.toLowerCase() || "")
          console.error(`[${format}] Kroki returned error in SVG format`)
          console.error(`[${format}] Error response body:`, text)
          const truncatedError = truncateErrorMessage(text)
          setError(`Kroki error: ${truncatedError}`)
          setErrorDetails({ message: text, contentType })
          setDiagramImageUrl(null)
        }
      } else if (contentType.includes("text/html")) {
        // HTML error page
        const shouldLog = ["c4plantuml", "excalidraw"].includes(format?.toLowerCase() || "")
        console.error(`[${format}] Kroki returned HTML error page`)
        console.error(`[${format}] Error response body:`, text)
        const truncatedError = truncateErrorMessage(text)
        setError(`Kroki error: ${truncatedError}`)
        setErrorDetails({ message: text, contentType })
        setDiagramImageUrl(null)
      } else if (contentType.includes("text/plain")) {
        // Text/plain usually means a syntax error from Kroki
        const shouldLog = ["c4plantuml", "excalidraw", "wireviz", "dbml", "nomnoml"].includes(format?.toLowerCase() || "")
        console.error(`[${format}] Kroki returned text/plain error`)
        console.error(`[${format}] Error response body:`, text)
        
        // Extract error message (usually starts with "Error" or contains line numbers)
        const fullErrorMessage = text.trim() || "Kroki returned a syntax error"
        const truncatedError = truncateErrorMessage(fullErrorMessage)
        setError(`Kroki error: ${truncatedError}`)
        setErrorDetails({ message: fullErrorMessage, contentType })
        setDiagramImageUrl(null)
      } else {
        // Other unexpected content types
        const shouldLog = ["c4plantuml", "excalidraw", "wireviz"].includes(format?.toLowerCase() || "")
        console.error(`[${format}] Kroki returned unexpected content type: ${contentType}`)
        console.error(`[${format}] Response body:`, text)
        const truncatedError = truncateErrorMessage(text)
        setError(`Kroki error: ${truncatedError || `Unexpected response (${contentType})`}`)
        setErrorDetails({ message: text, contentType })
        setDiagramImageUrl(null)
      }
    } catch (e) {
      const shouldLog = ["c4plantuml", "excalidraw"].includes(format?.toLowerCase() || "")
      console.error(`[${format}] Failed to fetch Kroki response:`, e)
      setError(`Failed to fetch diagram from Kroki: ${e.message}`)
      setErrorDetails({ message: e.message, contentType: null })
      setDiagramImageUrl(null)
    }
  }

  const handleRerenderFromCode = async () => {
    setError(null)
    if (!diagramType || !diagramSource || !diagramSource.trim()) {
      setError("No diagram to render. Generate one first.")
      return
    }
    try {
      if (typeof diagramSource !== "string" || diagramSource.trim().length === 0) {
        throw new Error("Diagram source is invalid or empty.")
      }
      const url = getKrokiUrl(diagramType, diagramSource)
      setKrokiUrl(url)
      await fetchKrokiDiagram(url, diagramType)
    } catch (e) {
      console.error(e)
      setError(e.message || "Failed to re-render diagram.")
    }
  }

  const handleDownloadDiagram = () => {
    if (!diagramImageUrl) return
    
    // Fetch the blob URL and create a download link
    fetch(diagramImageUrl)
      .then(res => res.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `diagram-${diagramType || 'diagram'}.svg`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      })
      .catch(err => {
        console.error('Failed to download diagram:', err)
        setError('Failed to download diagram.')
      })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold">DiagramAI</h1>
            </div>
            <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted/50">Prompt to Diagram</span>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Configuration Section */}
        <section className="mb-8">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Create Your Diagram</CardTitle>
              <CardDescription>Describe what you want to visualize and let AI generate it</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Left: API Key + Format */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="api-key" className="text-sm font-medium">
                      OpenAI API Key
                    </Label>
                    <Input
                      id="api-key"
                      type="password"
                      placeholder="sk-..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      disabled={isLoading}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="format" className="text-sm font-medium">
                      Diagram Format
                    </Label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat} disabled={isLoading}>
                      <SelectTrigger id="format">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {formatGroups.flatMap((group, groupIndex) => {
                          const elements = []
                          
                          // Add separator before each group except the first
                          if (groupIndex > 0) {
                            elements.push(<SelectSeparator key={`sep-${groupIndex}`} />)
                          }
                          
                          // Add group content
                          if (group.label) {
                            elements.push(
                              <SelectGroup key={`group-${groupIndex}`}>
                                <SelectLabel>{group.label}</SelectLabel>
                                {group.formats.map((format) => (
                                  <SelectItem key={format.value} value={format.value}>
                                    {format.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            )
                          } else {
                            // Auto-select without a group label - render items directly
                            group.formats.forEach((format) => {
                              elements.push(
                                <SelectItem key={format.value} value={format.value}>
                                  {format.label}
                                </SelectItem>
                              )
                            })
                          }
                          
                          return elements
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {/* Right: Prompt + Image */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="prompt" className="text-sm font-medium">
                        Description
                      </Label>
                      {imagePreview && (
                        <div className="flex items-center gap-2">
                          <div className="relative group">
                            <img
                              src={imagePreview || "/placeholder.svg"}
                              alt="Reference"
                              className="h-10 w-10 rounded-md object-cover border border-border"
                            />
                            <button
                              type="button"
                              onClick={handleRemoveImage}
                              className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              disabled={isLoading}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    <Textarea
                      id="prompt"
                      placeholder="Describe the diagram you want to create... (e.g., 'A flowchart showing user authentication process')"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      disabled={isLoading}
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isLoading}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      onClick={() => document.getElementById("image-upload")?.click()}
                      className="flex-1"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Reference Image
                    </Button>
                    <Button
                      onClick={handleGenerate}
                      disabled={isLoading || !apiKey.trim() || !prompt.trim()}
                      size="sm"
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white border-0"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Generate
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Description */}
        {description && (
          <Alert className="mb-6 border-blue-500/20 bg-blue-500/5">
            <Sparkles className="h-4 w-4 text-blue-500" />
            <AlertDescription className="text-sm text-foreground/80">{description}</AlertDescription>
          </Alert>
        )}

        {/* Error */}
        {error && (
          <Alert className="mb-6 border-destructive/50 bg-destructive/5">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-sm text-destructive space-y-3">
              <p className="break-words">{error}</p>
              {errorDetails && diagramSource && (
                <Button
                  onClick={handleFixError}
                  disabled={isLoading}
                  size="sm"
                  variant="outline"
                  className="border-destructive/30 hover:bg-destructive/10 bg-transparent"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Fixing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Fix Error with AI
                    </>
                  )}
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Results Section */}
        {(krokiUrl || diagramSource) && (
          <section className="grid gap-6 lg:grid-cols-3">
            {/* Diagram Preview - Takes up 2 columns */}
            <div className="lg:col-span-2">
              <Card className="border-border/50 h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Eye className="h-5 w-5 text-muted-foreground" />
                      Preview
                    </CardTitle>
                    {diagramType && (
                      <CardDescription className="mt-1">
                        {supportedFormats.find((f) => f.value === diagramType)?.label || diagramType}
                      </CardDescription>
                    )}
                  </div>
                  {diagramImageUrl && (
                    <Button
                      onClick={handleDownloadDiagram}
                      size="sm"
                      variant="outline"
                      className="gap-2 bg-transparent"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {diagramImageUrl ? (
                    <div className="border border-border rounded-lg overflow-hidden bg-white p-8 min-h-[400px] flex items-center justify-center">
                      <img
                        src={diagramImageUrl || "/placeholder.svg"}
                        alt={description || "Generated diagram"}
                        className="max-w-full h-auto"
                        onError={(e) => {
                          console.error(`[${diagramType}] Image blob load error`)
                          setError("Failed to display diagram image.")
                        }}
                      />
                    </div>
                  ) : (
                    <div className="border border-dashed border-border/50 rounded-lg bg-muted/20 min-h-[400px] flex items-center justify-center">
                      <div className="text-center space-y-2">
                        {isLoading ? (
                          <>
                            <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto" />
                            <p className="text-sm text-muted-foreground">Generating diagram...</p>
                          </>
                        ) : (
                          <>
                            <Eye className="h-12 w-12 text-muted-foreground/50 mx-auto" />
                            <p className="text-sm text-muted-foreground">Your diagram will appear here</p>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            {/* Code Editor - Takes up 1 column */}
            <div className="lg:col-span-1">
              <Card className="border-border/50 h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Code2 className="h-5 w-5 text-muted-foreground" />
                      Source Code
                    </CardTitle>
                    <CardDescription className="mt-1">Edit and re-render</CardDescription>
                  </div>
                  <Button onClick={() => setShowCode(!showCode)} size="sm" variant="ghost" className="lg:hidden">
                    {showCode ? "Hide" : "Show"}
                  </Button>
                </CardHeader>
                <CardContent className={showCode ? "block" : "hidden lg:block"}>
                  <div className="space-y-4">
                    <Textarea
                      value={diagramSource}
                      onChange={(e) => setDiagramSource(e.target.value)}
                      className="font-mono text-xs resize-none bg-muted/50"
                      rows={16}
                      placeholder="Diagram source code will appear here..."
                    />
                    <Button
                      onClick={handleRerenderFromCode}
                      variant="secondary"
                      className="w-full"
                      disabled={!diagramSource.trim()}
                    >
                      Re-render
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
