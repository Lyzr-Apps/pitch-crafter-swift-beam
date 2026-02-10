'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import {
  FiLoader,
  FiX,
  FiRefreshCw,
  FiCheck,
  FiSend,
  FiChevronDown,
  FiChevronUp,
  FiAlertCircle,
  FiInfo,
  FiCopy,
  FiUpload,
  FiFileText,
  FiDownload,
  FiSettings,
} from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

const AGENT_ID = '698ba36482f6dcfe57c94262'

// Heritage Premium Theme
const THEME_VARS = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--card-foreground': '30 22% 14%',
  '--popover': '35 29% 90%',
  '--popover-foreground': '30 22% 14%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--secondary': '35 20% 88%',
  '--secondary-foreground': '30 22% 18%',
  '--accent': '43 75% 38%',
  '--accent-foreground': '35 29% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 98%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%',
  '--border': '27 61% 26%',
  '--input': '35 15% 75%',
  '--ring': '27 61% 26%',
  '--radius': '0.5rem',
} as React.CSSProperties

// TypeScript interfaces
interface PitchData {
  executive_summary?: string
  key_features_and_benefits?: string
  technical_specifications?: string
  roi_and_value_proposition?: string
  call_to_action?: string
  full_pitch?: string
  tone_used?: string
  word_count?: number
  product_name?: string
}

interface ParsedResponse {
  structured: boolean
  data?: PitchData
  full_pitch?: string
  summary?: string
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

interface UploadedFile {
  name: string
  size: number
  type: string
  content: string
}

// Sample data matching the real test response
const SAMPLE_DATA: ParsedResponse = {
  structured: true,
  summary: 'Medium-length, professional B2B sales pitch for CloudSync Enterprise, highlighting ROI, technical reliability, and compliance for CTOs and IT Directors.',
  data: {
    executive_summary: 'Unlock seamless, secure data flow across your enterprise with CloudSync Enterprise\u2014the premier cloud-based data synchronization solution engineered for high-demand organizations. Empower your IT teams to reduce integration cycles, maximize operational efficiency, and ensure compliance with industry-leading uptime and security standards.',
    key_features_and_benefits: '### Key Features & Benefits\n- **Real-Time Bi-Directional Sync:** Ensure data consistency and availability with seamless synchronization across more than 50 leading data sources\u2014eliminating silos and empowering cross-functional insights.\n- **Blazing Performance:** Scale your operations effortlessly with support for up to 10TB of daily data throughput\u2014meeting the demands of even the most data-intensive environments.\n- **Business Continuity Assured:** Enjoy unparalleled reliability with a 99.99% uptime SLA, minimizing disruptions to your mission-critical workloads.\n- **Enterprise-Grade Security:** Rest easy with SOC 2 Type II certification, robust audit logging, and native single sign-on (SSO) integration for secure, compliant access control.\n- **Time Savings & Efficiency:** Accelerate your data integration lifecycle by up to 75%, freeing valuable IT resources for strategic initiatives and innovation.\n- **Automated Conflict Resolution:** Reduce manual oversight with intelligent conflict management that ensures data integrity and seamless synchronization.',
    technical_specifications: '### Technical Specifications\n- **Data Sources Supported:** 50+ (major databases, SaaS apps, cloud services)\n- **Uptime SLA:** 99.99%\n- **Throughput:** Up to 10TB daily\n- **Security:** SOC 2 Type II certified\n- **User Access:** Enterprise SSO integration (SAML, OAuth)\n- **Audit Logging:** Comprehensive, exportable logs\n- **Pricing:** Starts at $2,500/month (up to 50 users)',
    roi_and_value_proposition: '### ROI & Value Proposition\nBy slashing data integration times by 75%, CloudSync Enterprise delivers rapid time-to-value and substantial cost reductions in IT resource allocation. Its automated conflict resolution and audit capabilities mitigate risk, streamline compliance, and increase trust in business intelligence. The combination of high throughput, near-perfect uptime, and security certifications ensures that scaling up never means compromising on reliability or compliance\u2014translating into consistent service delivery, improved operational agility, and lower total cost of ownership.\n\n**Quantifiable Impact:**\n- 75% reduction in data integration effort\n- Significant drop in unplanned downtime and data errors\n- Lower compliance burden with SOC 2 Type II standards',
    call_to_action: 'Ready to empower your team with future-proof, hassle-free data synchronization? Contact us today to schedule a personalized CloudSync Enterprise demonstration and discover how you can accelerate your enterprise\u2019s digital transformation.',
    full_pitch: '## Executive Summary\nUnlock seamless, secure data flow across your enterprise with CloudSync Enterprise\u2014the premier cloud-based data synchronization solution engineered for high-demand organizations. Empower your IT teams to reduce integration cycles, maximize operational efficiency, and ensure compliance with industry-leading uptime and security standards.\n\n## Key Features & Benefits\n- **Real-Time Bi-Directional Sync:** Ensure data consistency and availability with seamless synchronization across more than 50 leading data sources\u2014eliminating silos and empowering cross-functional insights.\n- **Blazing Performance:** Scale your operations effortlessly with support for up to 10TB of daily data throughput\u2014meeting the demands of even the most data-intensive environments.\n- **Business Continuity Assured:** Enjoy unparalleled reliability with a 99.99% uptime SLA, minimizing disruptions to your mission-critical workloads.\n- **Enterprise-Grade Security:** Rest easy with SOC 2 Type II certification, robust audit logging, and native single sign-on (SSO) integration for secure, compliant access control.\n- **Time Savings & Efficiency:** Accelerate your data integration lifecycle by up to 75%, freeing valuable IT resources for strategic initiatives and innovation.\n- **Automated Conflict Resolution:** Reduce manual oversight with intelligent conflict management that ensures data integrity and seamless synchronization.\n\n## Technical Specifications\n- **Data Sources Supported:** 50+ (major databases, SaaS apps, cloud services)\n- **Uptime SLA:** 99.99%\n- **Throughput:** Up to 10TB daily\n- **Security:** SOC 2 Type II certified\n- **User Access:** Enterprise SSO integration (SAML, OAuth)\n- **Audit Logging:** Comprehensive, exportable logs\n- **Pricing:** Starts at $2,500/month (up to 50 users)\n\n## ROI & Value Proposition\nBy slashing data integration times by 75%, CloudSync Enterprise delivers rapid time-to-value and substantial cost reductions in IT resource allocation. Its automated conflict resolution and audit capabilities mitigate risk, streamline compliance, and increase trust in business intelligence. The combination of high throughput, near-perfect uptime, and security certifications ensures that scaling up never means compromising on reliability or compliance\u2014translating into consistent service delivery, improved operational agility, and lower total cost of ownership.\n\n**Quantifiable Impact:**\n- 75% reduction in data integration effort\n- Significant drop in unplanned downtime and data errors\n- Lower compliance burden with SOC 2 Type II standards\n\n## Call to Action\nReady to empower your team with future-proof, hassle-free data synchronization? Contact us today to schedule a personalized CloudSync Enterprise demonstration and discover how you can accelerate your enterprise\u2019s digital transformation.',
    tone_used: 'Professional',
    word_count: 526,
    product_name: 'CloudSync Enterprise',
  },
  metadata: {
    agent_name: 'Sales Pitch Generator Agent',
    timestamp: '2024-06-09T22:11:00Z',
  },
}

// Markdown renderer
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-serif font-semibold text-base mt-4 mb-2 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-serif font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed text-card-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed text-card-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-2" />
        return (
          <p key={i} className="text-sm leading-relaxed text-card-foreground">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// Parse the agent response
function parseAgentResponse(rawResponse: any): ParsedResponse {
  try {
    let parsed = rawResponse
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed)
      } catch {
        return { structured: false, full_pitch: rawResponse }
      }
    }
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed)
      } catch {
        return { structured: false, full_pitch: parsed }
      }
    }

    const result = parsed?.result ?? parsed
    const data = result?.data ?? parsed?.data
    const summary = result?.summary ?? parsed?.summary ?? ''
    const metadata = parsed?.metadata ?? result?.metadata

    if (data) {
      return {
        structured: true,
        data: {
          executive_summary: data?.executive_summary ?? '',
          key_features_and_benefits: data?.key_features_and_benefits ?? '',
          technical_specifications: data?.technical_specifications ?? '',
          roi_and_value_proposition: data?.roi_and_value_proposition ?? '',
          call_to_action: data?.call_to_action ?? '',
          full_pitch: data?.full_pitch ?? '',
          tone_used: data?.tone_used ?? '',
          word_count: data?.word_count ?? 0,
          product_name: data?.product_name ?? '',
        },
        summary,
        metadata,
      }
    }

    const fullPitch = result?.full_pitch ?? parsed?.full_pitch ?? ''
    if (fullPitch) {
      return { structured: false, full_pitch: fullPitch, summary, metadata }
    }

    return {
      structured: false,
      full_pitch: typeof rawResponse === 'string' ? rawResponse : JSON.stringify(rawResponse, null, 2),
      summary,
      metadata,
    }
  } catch {
    return {
      structured: false,
      full_pitch: typeof rawResponse === 'string' ? rawResponse : 'Unable to parse response.',
    }
  }
}

// Format file size
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

// Section card component for output
function PitchSection({ title, content, icon }: { title: string; content: string; icon: React.ReactNode }) {
  const [expanded, setExpanded] = useState(true)

  if (!content) return null

  return (
    <Card className="bg-card shadow-md border border-border/30 overflow-hidden transition-all duration-300">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/50 transition-colors duration-200 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-primary">{icon}</span>
          <h3 className="font-serif font-semibold text-sm text-foreground tracking-wide">{title}</h3>
        </div>
        {expanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {expanded && (
        <>
          <Separator className="bg-border/20" />
          <CardContent className="px-5 py-4">
            {renderMarkdown(content)}
          </CardContent>
        </>
      )}
    </Card>
  )
}

export default function Home() {
  // State
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isReading, setIsReading] = useState(false)
  const [tone, setTone] = useState<string>('Professional')
  const [pitchLength, setPitchLength] = useState<string>('Medium')
  const [emphasisFeatures, setEmphasisFeatures] = useState(false)
  const [emphasisTechSpecs, setEmphasisTechSpecs] = useState(false)
  const [emphasisROI, setEmphasisROI] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [pitchResult, setPitchResult] = useState<ParsedResponse | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [copySuccess, setCopySuccess] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [outputTab, setOutputTab] = useState<string>('sections')

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Populate sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setPitchResult(SAMPLE_DATA)
      setUploadedFile({
        name: 'CloudSync_Enterprise_Overview.txt',
        size: 2048,
        type: 'text/plain',
        content: 'CloudSync Enterprise - a cloud-based data synchronization platform. Key features: Real-time bi-directional sync across 50+ data sources, 99.99% uptime SLA, SOC 2 Type II certified, reduces data integration time by 75%...',
      })
    } else {
      setPitchResult(null)
      setUploadedFile(null)
      setErrorMsg(null)
    }
  }, [showSampleData])

  // File reading
  const readFile = useCallback((file: File) => {
    setIsReading(true)
    setErrorMsg(null)

    const allowedTypes = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/csv', 'text/markdown']
    const allowedExtensions = ['.txt', '.pdf', '.docx', '.csv', '.md']
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(ext)) {
      setErrorMsg('Unsupported file type. Please upload a TXT, PDF, DOCX, CSV, or MD file.')
      setIsReading(false)
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File is too large. Maximum size is 10 MB.')
      setIsReading(false)
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setUploadedFile({
        name: file.name,
        size: file.size,
        type: file.type || ext,
        content: content || '',
      })
      setIsReading(false)
    }
    reader.onerror = () => {
      setErrorMsg('Failed to read file. Please try again.')
      setIsReading(false)
    }
    reader.readAsText(file)
  }, [])

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      readFile(files[0])
    }
  }, [readFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      readFile(files[0])
    }
  }, [readFile])

  // Generate pitch
  const handleGenerate = async () => {
    if (!uploadedFile) {
      setErrorMsg('Please upload a document first.')
      return
    }

    setIsGenerating(true)
    setErrorMsg(null)
    setPitchResult(null)
    setActiveAgentId(AGENT_ID)

    try {
      const emphasisAreas: string[] = []
      if (emphasisFeatures) emphasisAreas.push('Features & Benefits')
      if (emphasisTechSpecs) emphasisAreas.push('Technical Specifications')
      if (emphasisROI) emphasisAreas.push('ROI & Value Proposition')

      const emphasisStr = emphasisAreas.length > 0 ? emphasisAreas.join(', ') : 'general overview'

      const message = `Generate a ${tone.toLowerCase()}, ${pitchLength.toLowerCase()}-length B2B sales pitch for the following product document. Emphasize: ${emphasisStr}.\n\nDocument Content:\n${uploadedFile.content}`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const parsed = parseAgentResponse(result?.response?.result ?? result?.response)
        setPitchResult(parsed)
      } else {
        setErrorMsg(result?.error ?? 'Failed to generate pitch. Please try again.')
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred. Please try again.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }

  // Copy pitch
  const handleCopy = async () => {
    const text = pitchResult?.data?.full_pitch ?? pitchResult?.full_pitch ?? ''
    if (!text) return
    const success = await copyToClipboard(text)
    if (success) {
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    }
  }

  // Download pitch
  const handleDownload = () => {
    const text = pitchResult?.data?.full_pitch ?? pitchResult?.full_pitch ?? ''
    if (!text) return
    const productName = pitchResult?.data?.product_name ?? 'pitch'
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${productName.replace(/\s+/g, '_')}_Sales_Pitch.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Remove uploaded file
  const handleRemoveFile = () => {
    setUploadedFile(null)
    setPitchResult(null)
    setErrorMsg(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const displayResult = pitchResult
  const hasStructured = displayResult?.structured && displayResult?.data
  const toneUsed = displayResult?.data?.tone_used ?? ''
  const wordCount = displayResult?.data?.word_count ?? 0
  const productName = displayResult?.data?.product_name ?? ''

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/20 bg-card/60 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-md">
              <FiFileText className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-semibold text-foreground tracking-tight">SalesPitch Pro</h1>
              <p className="text-xs text-muted-foreground font-sans">Document-to-Pitch Generator for B2B Sales</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-sans">Sample Data</Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={setShowSampleData}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">

          {/* LEFT COLUMN - Input & Configuration (40%) */}
          <div className="lg:col-span-2 space-y-5">

            {/* Document Upload Zone */}
            <Card className="bg-card shadow-lg border border-border/20">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base font-semibold flex items-center gap-2">
                  <FiUpload className="w-4 h-4 text-primary" />
                  Upload Document
                </CardTitle>
                <CardDescription className="text-xs font-sans">
                  Upload your product documentation to generate a tailored sales pitch.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!uploadedFile ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-input hover:border-primary/60 hover:bg-secondary/30'}`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.pdf,.docx,.csv,.md"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    {isReading ? (
                      <div className="flex flex-col items-center gap-3">
                        <FiLoader className="w-8 h-8 text-primary animate-spin" />
                        <p className="text-sm text-muted-foreground font-sans">Reading file...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                          <FiUpload className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-sans font-medium text-foreground">
                            {isDragging ? 'Drop your file here' : 'Drag & drop or click to browse'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 font-sans">Supports TXT, PDF, DOCX, CSV, MD</p>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs font-mono">TXT</Badge>
                          <Badge variant="secondary" className="text-xs font-mono">PDF</Badge>
                          <Badge variant="secondary" className="text-xs font-mono">DOCX</Badge>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border border-border/30 rounded-lg p-4 bg-secondary/20">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FiFileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate font-sans">{uploadedFile.name}</p>
                          <p className="text-xs text-muted-foreground font-sans mt-0.5">{formatFileSize(uploadedFile.size)}</p>
                          <p className="text-xs text-muted-foreground mt-1 font-sans">
                            {(uploadedFile.content?.length ?? 0) > 0
                              ? `${uploadedFile.content.length.toLocaleString()} characters extracted`
                              : 'No text extracted'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleRemoveFile}
                        className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                        aria-label="Remove file"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                    {(uploadedFile.content?.length ?? 0) > 0 && (
                      <div className="mt-3 p-3 bg-background/60 rounded-md border border-border/15 max-h-24 overflow-y-auto">
                        <p className="text-xs text-muted-foreground font-mono leading-relaxed whitespace-pre-wrap">
                          {uploadedFile.content.slice(0, 300)}
                          {uploadedFile.content.length > 300 ? '...' : ''}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Configuration Panel */}
            <Card className="bg-card shadow-lg border border-border/20">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base font-semibold flex items-center gap-2">
                  <FiSettings className="w-4 h-4 text-primary" />
                  Pitch Configuration
                </CardTitle>
                <CardDescription className="text-xs font-sans">
                  Customize the tone, length, and focus areas for your pitch.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Tone Selection */}
                <div className="space-y-2.5">
                  <Label className="text-xs font-sans font-medium text-foreground uppercase tracking-wider">Pitch Tone</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Professional', 'Conversational', 'Technical'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTone(t)}
                        className={`px-3 py-2.5 rounded-lg text-xs font-sans font-medium transition-all duration-200 border ${tone === t ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-background border-border/30 text-foreground hover:bg-secondary/50 hover:border-border/50'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border/15" />

                {/* Length Selection */}
                <div className="space-y-2.5">
                  <Label className="text-xs font-sans font-medium text-foreground uppercase tracking-wider">Pitch Length</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Short', 'Medium', 'Detailed'].map((l) => (
                      <button
                        key={l}
                        onClick={() => setPitchLength(l)}
                        className={`px-3 py-2.5 rounded-lg text-xs font-sans font-medium transition-all duration-200 border ${pitchLength === l ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-background border-border/30 text-foreground hover:bg-secondary/50 hover:border-border/50'}`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border/15" />

                {/* Emphasis Areas */}
                <div className="space-y-3">
                  <Label className="text-xs font-sans font-medium text-foreground uppercase tracking-wider">Emphasis Areas</Label>
                  <div className="space-y-2.5">
                    <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={emphasisFeatures}
                        onChange={(e) => setEmphasisFeatures(e.target.checked)}
                        className="w-4 h-4 rounded border-input accent-primary"
                      />
                      <span className="text-sm font-sans text-foreground">Features & Benefits</span>
                    </label>
                    <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={emphasisTechSpecs}
                        onChange={(e) => setEmphasisTechSpecs(e.target.checked)}
                        className="w-4 h-4 rounded border-input accent-primary"
                      />
                      <span className="text-sm font-sans text-foreground">Technical Specifications</span>
                    </label>
                    <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={emphasisROI}
                        onChange={(e) => setEmphasisROI(e.target.checked)}
                        className="w-4 h-4 rounded border-input accent-primary"
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-sans text-foreground">ROI & Value Proposition</span>
                        <Badge variant="secondary" className="text-xs font-sans">Recommended</Badge>
                      </div>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !uploadedFile}
              className="w-full py-6 bg-accent text-accent-foreground hover:bg-accent/90 font-sans font-semibold text-sm tracking-wide shadow-lg transition-all duration-300 hover:shadow-xl disabled:opacity-50"
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <FiLoader className="w-4 h-4 animate-spin" />
                  Generating Pitch...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FiSend className="w-4 h-4" />
                  Generate Pitch
                </span>
              )}
            </Button>

            {/* Error Message */}
            {errorMsg && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <FiAlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive font-sans">{errorMsg}</p>
              </div>
            )}

            {/* Agent Status */}
            <Card className="bg-card/60 shadow-sm border border-border/15">
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-accent animate-pulse' : 'bg-green-500'}`} />
                    <span className="text-xs font-sans text-muted-foreground">Sales Pitch Generator Agent</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground/60">{activeAgentId ? 'Processing...' : 'Ready'}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN - Output Panel (60%) */}
          <div className="lg:col-span-3">
            {!displayResult ? (
              /* Empty State */
              <Card className="bg-card shadow-lg border border-border/20 h-full min-h-[500px] flex items-center justify-center">
                <CardContent className="text-center max-w-sm py-16">
                  <div className="w-16 h-16 rounded-full bg-secondary mx-auto flex items-center justify-center mb-5">
                    <FiFileText className="w-7 h-7 text-primary/60" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Your Pitch Will Appear Here</h3>
                  <p className="text-sm text-muted-foreground font-sans leading-relaxed">
                    Upload a product document and configure your preferences. Then click
                    &ldquo;Generate Pitch&rdquo; to create a polished B2B sales pitch tailored to your needs.
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <FiInfo className="w-3.5 h-3.5 text-muted-foreground/60" />
                    <span className="text-xs text-muted-foreground/60 font-sans">Toggle &ldquo;Sample Data&rdquo; to preview a sample pitch</span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Result Display */
              <div className="space-y-4">
                {/* Metadata Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {productName && (
                    <Badge className="bg-primary text-primary-foreground font-sans text-xs px-3 py-1">{productName}</Badge>
                  )}
                  {toneUsed && (
                    <Badge variant="secondary" className="font-sans text-xs px-3 py-1">{toneUsed} Tone</Badge>
                  )}
                  {wordCount > 0 && (
                    <Badge variant="secondary" className="font-mono text-xs px-3 py-1">{wordCount.toLocaleString()} words</Badge>
                  )}
                  {displayResult?.metadata?.timestamp && (
                    <Badge variant="outline" className="font-mono text-xs px-3 py-1 border-border/30 text-muted-foreground">
                      {displayResult.metadata.timestamp}
                    </Badge>
                  )}
                </div>

                {/* Summary */}
                {displayResult?.summary && (
                  <div className="p-3.5 rounded-lg bg-secondary/40 border border-border/15">
                    <p className="text-sm text-muted-foreground font-sans leading-relaxed">{displayResult.summary}</p>
                  </div>
                )}

                {/* Tabbed Output */}
                <Card className="bg-card shadow-lg border border-border/20">
                  <Tabs value={outputTab} onValueChange={setOutputTab} className="w-full">
                    <div className="px-4 pt-3">
                      <TabsList className="bg-secondary/50 w-full">
                        <TabsTrigger value="sections" className="flex-1 text-xs font-sans">By Section</TabsTrigger>
                        <TabsTrigger value="full" className="flex-1 text-xs font-sans">Full Pitch</TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="sections" className="mt-0">
                      <ScrollArea className="h-[calc(100vh-380px)] min-h-[400px]">
                        <div className="p-4 space-y-3">
                          {hasStructured ? (
                            <>
                              <PitchSection
                                title="Executive Summary"
                                content={displayResult.data?.executive_summary ?? ''}
                                icon={<FiFileText className="w-4 h-4" />}
                              />
                              <PitchSection
                                title="Key Features & Benefits"
                                content={displayResult.data?.key_features_and_benefits ?? ''}
                                icon={<FiCheck className="w-4 h-4" />}
                              />
                              <PitchSection
                                title="Technical Specifications"
                                content={displayResult.data?.technical_specifications ?? ''}
                                icon={<FiInfo className="w-4 h-4" />}
                              />
                              <PitchSection
                                title="ROI & Value Proposition"
                                content={displayResult.data?.roi_and_value_proposition ?? ''}
                                icon={<FiChevronUp className="w-4 h-4" />}
                              />
                              <PitchSection
                                title="Call to Action"
                                content={displayResult.data?.call_to_action ?? ''}
                                icon={<FiSend className="w-4 h-4" />}
                              />
                            </>
                          ) : (
                            <div className="p-4">
                              {renderMarkdown(displayResult?.full_pitch ?? '')}
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="full" className="mt-0">
                      <ScrollArea className="h-[calc(100vh-380px)] min-h-[400px]">
                        <div className="p-5">
                          {renderMarkdown(displayResult?.data?.full_pitch ?? displayResult?.full_pitch ?? '')}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>

                  {/* Action Bar */}
                  <Separator className="bg-border/15" />
                  <CardFooter className="py-3 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="text-xs font-sans gap-1.5 border-border/30 hover:bg-secondary/50"
                      >
                        {copySuccess ? (
                          <>
                            <FiCheck className="w-3.5 h-3.5 text-green-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <FiCopy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownload}
                        className="text-xs font-sans gap-1.5 border-border/30 hover:bg-secondary/50"
                      >
                        <FiDownload className="w-3.5 h-3.5" />
                        Download
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleGenerate}
                      disabled={isGenerating || !uploadedFile}
                      className="text-xs font-sans gap-1.5 border-border/30 hover:bg-secondary/50"
                    >
                      {isGenerating ? (
                        <FiLoader className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FiRefreshCw className="w-3.5 h-3.5" />
                      )}
                      Regenerate
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
