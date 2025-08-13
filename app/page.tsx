"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Shield,
  Upload,
  CheckCircle,
  AlertTriangle,
  FileText,
  X,
  Download,
  AlertCircleIcon,
  Calendar,
  User,
  CreditCard,
  Building,
  Stethoscope,
  PlayCircle,
} from "lucide-react"

// Types for our claim processing system
interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  file: File
  status: "uploading" | "processing" | "completed" | "error"
  progress: number
}

interface ExtractedData {
  patientName: string
  policyId: string
  billingCode: string
  totalAmount: number
  procedureDate: string
  providerName: string
  diagnosis: string
}

interface ProcessedClaim {
  id: string
  fileName: string
  extractedData: ExtractedData
  fraudScore: number
  approvalProbability: number
  missingFields: string[]
  processedAt: string
}

// Added sample data for demonstration
const SAMPLE_CLAIMS: ProcessedClaim[] = [
  {
    id: "sample-1",
    fileName: "health_claim_mri_scan.pdf",
    extractedData: {
      patientName: "John Smith",
      policyId: "POL-H001-2024",
      billingCode: "H001-MRI",
      totalAmount: 12500,
      procedureDate: "2024-01-15",
      providerName: "City General Hospital",
      diagnosis: "Lower back pain - MRI scan required",
    },
    fraudScore: 15.2,
    approvalProbability: 89.5,
    missingFields: [],
    processedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "sample-2",
    fileName: "motor_claim_accident_repair.pdf",
    extractedData: {
      patientName: "Sarah Johnson",
      policyId: "POL-M002-2024",
      billingCode: "M002-REPAIR",
      totalAmount: 8750,
      procedureDate: "2024-01-18",
      providerName: "Metro Auto Repair",
      diagnosis: "Front bumper damage from collision",
    },
    fraudScore: 78.3,
    approvalProbability: 34.7,
    missingFields: ["Police Report", "Witness Statements"],
    processedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "sample-3",
    fileName: "health_claim_surgery.pdf",
    extractedData: {
      patientName: "Michael Chen",
      policyId: "POL-H003-2024",
      billingCode: "H003-SURGERY",
      totalAmount: 45000,
      procedureDate: "2024-01-20",
      providerName: "Regional Medical Center",
      diagnosis: "Appendectomy - emergency surgery",
    },
    fraudScore: 42.1,
    approvalProbability: 67.8,
    missingFields: ["Medical History", "Pre-authorization"],
    processedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]

// Mock AWS services simulation
const mockTextractOCR = async (file: File): Promise<ExtractedData> => {
  // Simulate OCR processing delay
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Return mock extracted data based on file name patterns
  const mockData: ExtractedData = {
    patientName: file.name.includes("health") ? "John Smith" : "Sarah Johnson",
    policyId: `POL-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    billingCode: file.name.includes("health") ? "H001-MRI" : "M002-REPAIR",
    totalAmount: Math.floor(Math.random() * 50000) + 5000,
    procedureDate: new Date().toISOString().split("T")[0],
    providerName: file.name.includes("health") ? "City General Hospital" : "Metro Auto Repair",
    diagnosis: file.name.includes("health") ? "Lower back pain" : "Front bumper damage",
  }

  return mockData
}

const mockComprehendMedical = async (data: ExtractedData): Promise<string[]> => {
  // Simulate entity extraction
  await new Promise((resolve) => setTimeout(resolve, 1000))

  const missingFields: string[] = []
  if (!data.patientName) missingFields.push("Patient Name")
  if (!data.policyId) missingFields.push("Policy ID")
  if (Math.random() > 0.7) missingFields.push("Medical History")
  if (Math.random() > 0.8) missingFields.push("Prescription Details")

  return missingFields
}

const mockFraudDetection = async (): Promise<number> => {
  // Simulate fraud detection processing
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return Math.random() * 100
}

const mockApprovalPrediction = async (): Promise<number> => {
  // Simulate approval prediction
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return Math.random() * 100
}

export default function ClaimsIntakeSystem() {
  const [activeTab, setActiveTab] = useState("upload")
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  // Initialize with sample data for demonstration
  const [processedClaims, setProcessedClaims] = useState<ProcessedClaim[]>(SAMPLE_CLAIMS)
  const [isDragOver, setIsDragOver] = useState(false)

  // File upload handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }, [])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      handleFiles(files)
    }
  }, [])

  const validateFile = (file: File): boolean => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "text/xml",
      "application/xml",
      "text/csv",
      "application/csv",
    ]

    const maxSize = 10 * 1024 * 1024 // 10MB

    return allowedTypes.includes(file.type) && file.size <= maxSize
  }

  const handleFiles = async (files: File[]) => {
    const validFiles = files.filter(validateFile)

    const newUploadedFiles: UploadedFile[] = validFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      file,
      status: "uploading",
      progress: 0,
    }))

    setUploadedFiles((prev) => [...prev, ...newUploadedFiles])

    // Process each file
    for (const uploadedFile of newUploadedFiles) {
      await processFile(uploadedFile)
    }
  }

  const processFile = async (uploadedFile: UploadedFile) => {
    try {
      // Update status to processing
      setUploadedFiles((prev) =>
        prev.map((f) => (f.id === uploadedFile.id ? { ...f, status: "processing", progress: 20 } : f)),
      )

      // Step 1: OCR Extraction
      const extractedData = await mockTextractOCR(uploadedFile.file)
      setUploadedFiles((prev) => prev.map((f) => (f.id === uploadedFile.id ? { ...f, progress: 50 } : f)))

      // Step 2: Entity Extraction
      const missingFields = await mockComprehendMedical(extractedData)
      setUploadedFiles((prev) => prev.map((f) => (f.id === uploadedFile.id ? { ...f, progress: 70 } : f)))

      // Step 3: Fraud Detection
      const fraudScore = await mockFraudDetection()
      setUploadedFiles((prev) => prev.map((f) => (f.id === uploadedFile.id ? { ...f, progress: 85 } : f)))

      // Step 4: Approval Prediction
      const approvalProbability = await mockApprovalPrediction()
      setUploadedFiles((prev) =>
        prev.map((f) => (f.id === uploadedFile.id ? { ...f, progress: 100, status: "completed" } : f)),
      )

      // Create processed claim
      const processedClaim: ProcessedClaim = {
        id: uploadedFile.id,
        fileName: uploadedFile.name,
        extractedData,
        fraudScore,
        approvalProbability,
        missingFields,
        processedAt: new Date().toISOString(),
      }

      setProcessedClaims((prev) => [...prev, processedClaim])
    } catch (error) {
      setUploadedFiles((prev) =>
        prev.map((f) => (f.id === uploadedFile.id ? { ...f, status: "error", progress: 0 } : f)),
      )
    }
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId))
    setProcessedClaims((prev) => prev.filter((c) => c.id !== fileId))
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  // Added download functionality for processed claims
  const downloadClaimData = (claim: ProcessedClaim, format: "json" | "csv") => {
    const data = {
      fileName: claim.fileName,
      processedAt: claim.processedAt,
      extractedData: claim.extractedData,
      fraudScore: claim.fraudScore,
      approvalProbability: claim.approvalProbability,
      missingFields: claim.missingFields,
    }

    if (format === "json") {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `claim-${claim.id}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } else {
      const csvContent = [
        "Field,Value",
        `File Name,${claim.fileName}`,
        `Patient Name,${claim.extractedData.patientName}`,
        `Policy ID,${claim.extractedData.policyId}`,
        `Billing Code,${claim.extractedData.billingCode}`,
        `Total Amount,$${claim.extractedData.totalAmount.toLocaleString()}`,
        `Procedure Date,${claim.extractedData.procedureDate}`,
        `Provider Name,${claim.extractedData.providerName}`,
        `Diagnosis,${claim.extractedData.diagnosis}`,
        `Fraud Score,${claim.fraudScore.toFixed(1)}%`,
        `Approval Probability,${claim.approvalProbability.toFixed(1)}%`,
        `Missing Fields,"${claim.missingFields.join(", ")}"`,
        `Processed At,${new Date(claim.processedAt).toLocaleString()}`,
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `claim-${claim.id}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  // Added helper functions for risk assessment
  const getRiskLevel = (score: number) => {
    return score > 70 ? "high" : score > 40 ? "medium" : "low"
  }

  const getRiskBadgeClass = (level: string) => {
    return level === "high"
      ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      : level === "medium"
        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
        : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
  }

  const getRiskProgressClass = (level: string) => {
    return level === "high"
      ? "[&>div]:bg-red-500"
      : level === "medium"
        ? "[&>div]:bg-yellow-500"
        : "[&>div]:bg-green-500"
  }

  // Added demo functionality to load sample files
  const loadSampleData = () => {
    // Create mock file objects for demonstration
    const sampleFiles = [
      { name: "health_claim_mri_scan.pdf", size: 245760, type: "application/pdf" },
      { name: "motor_claim_accident_repair.pdf", size: 189440, type: "application/pdf" },
      { name: "health_claim_surgery.pdf", size: 356352, type: "application/pdf" },
    ]

    const mockFiles = sampleFiles.map((fileInfo) => {
      const mockFile = new File(["mock content"], fileInfo.name, { type: fileInfo.type })
      Object.defineProperty(mockFile, "size", { value: fileInfo.size })
      return mockFile
    })

    handleFiles(mockFiles)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                AI Claims Intake & Triage System
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Intelligent claim processing for hospitals, TPAs, and insurers
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <Shield className="w-3 h-3 mr-1" />
                HIPAA Compliant
              </Badge>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                <Shield className="w-3 h-3 mr-1" />
                IRDAI Compliant
              </Badge>
              <Badge
                variant="secondary"
                className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
              >
                <Shield className="w-3 h-3 mr-1" />
                GDPR Compliant
              </Badge>
            </div>
          </div>

          {/* Added demo section for easy testing */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-100">Demo Mode</h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Try the system with sample claims data (health & motor insurance)
                </p>
              </div>
              <Button
                onClick={loadSampleData}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-100 bg-transparent"
              >
                <PlayCircle className="w-4 h-4 mr-2" />
                Load Sample Claims
              </Button>
            </div>
          </div>
        </div>

        {/* Main Dashboard */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Claims Processing Dashboard</CardTitle>
            <CardDescription>Upload, validate, and process insurance claims with AI-powered analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Claim Upload
                </TabsTrigger>
                <TabsTrigger value="validation" className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Validation & Missing Docs
                </TabsTrigger>
                <TabsTrigger value="predictions" className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Fraud & Approval Predictions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Upload Claim Documents</CardTitle>
                    <CardDescription>
                      Drag and drop your claim files or click to browse. Supported formats: PDF, JPEG, PNG, HL7/FHIR
                      XML, CSV (Max 10MB per file)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      className={`border-2 border-dashed rounded-lg p-12 text-center transition-all duration-200 ${
                        isDragOver
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : "border-gray-300 dark:border-gray-600 hover:border-blue-400"
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragOver ? "text-blue-500" : "text-gray-400"}`} />
                      <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {isDragOver ? "Drop files here" : "Drop your claim files here"}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        PDF, JPEG, PNG, XML, CSV files up to 10MB
                      </p>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png,.xml,.csv"
                        onChange={handleFileInput}
                        className="hidden"
                        id="file-upload"
                      />
                      <Button asChild>
                        <label htmlFor="file-upload" className="cursor-pointer">
                          Browse Files
                        </label>
                      </Button>
                    </div>

                    {uploadedFiles.length > 0 && (
                      <div className="mt-6 space-y-3">
                        <h3 className="text-lg font-semibold">Uploaded Files</h3>
                        {uploadedFiles.map((file) => (
                          <div key={file.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <div>
                                  <p className="font-medium">{file.name}</p>
                                  <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    file.status === "completed"
                                      ? "default"
                                      : file.status === "error"
                                        ? "destructive"
                                        : "secondary"
                                  }
                                >
                                  {file.status}
                                </Badge>
                                <Button variant="ghost" size="sm" onClick={() => removeFile(file.id)}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            {file.status !== "completed" && file.status !== "error" && (
                              <Progress value={file.progress} className="w-full" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="validation" className="space-y-4">
                {processedClaims.length > 0 ? (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5" />
                          Extracted Claim Data
                        </CardTitle>
                        <CardDescription>Review extracted information from processed claims</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>File Name</TableHead>
                                <TableHead>Patient Name</TableHead>
                                <TableHead>Policy ID</TableHead>
                                <TableHead>Billing Code</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Provider</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {processedClaims.map((claim) => (
                                <TableRow key={claim.id}>
                                  <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4 h-4 text-blue-600" />
                                      {claim.fileName}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <User className="w-4 h-4 text-gray-500" />
                                      {claim.extractedData.patientName}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="w-4 h-4 text-gray-500" />
                                      {claim.extractedData.policyId}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline">{claim.extractedData.billingCode}</Badge>
                                  </TableCell>
                                  <TableCell className="font-semibold">
                                    {formatCurrency(claim.extractedData.totalAmount)}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <Calendar className="w-4 h-4 text-gray-500" />
                                      {formatDate(claim.extractedData.procedureDate)}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <Building className="w-4 h-4 text-gray-500" />
                                      <span className="truncate max-w-32">{claim.extractedData.providerName}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={claim.missingFields.length === 0 ? "default" : "secondary"}
                                      className={
                                        claim.missingFields.length === 0
                                          ? "bg-green-100 text-green-800"
                                          : "bg-yellow-100 text-yellow-800"
                                      }
                                    >
                                      {claim.missingFields.length === 0 ? "Complete" : "Incomplete"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => downloadClaimData(claim, "json")}
                                        title="Download as JSON"
                                      >
                                        <Download className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => downloadClaimData(claim, "csv")}
                                        title="Download as CSV"
                                      >
                                        <FileText className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Missing documents checklist section */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertCircleIcon className="w-5 h-5" />
                          Missing Documents Checklist
                        </CardTitle>
                        <CardDescription>Review claims with missing or incomplete information</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {processedClaims.some((claim) => claim.missingFields.length > 0) ? (
                          <div className="space-y-4">
                            {processedClaims
                              .filter((claim) => claim.missingFields.length > 0)
                              .map((claim) => (
                                <div
                                  key={claim.id}
                                  className="border rounded-lg p-4 bg-yellow-50 dark:bg-yellow-900/20"
                                >
                                  <div className="flex items-start justify-between mb-3">
                                    <div>
                                      <h4 className="font-semibold text-gray-900 dark:text-white">{claim.fileName}</h4>
                                      <p className="text-sm text-gray-600 dark:text-gray-400">
                                        Patient: {claim.extractedData.patientName} | Policy:{" "}
                                        {claim.extractedData.policyId}
                                      </p>
                                    </div>
                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                      {claim.missingFields.length} Missing
                                    </Badge>
                                  </div>

                                  <div className="space-y-2">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                      Missing Required Fields:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {claim.missingFields.map((field, index) => (
                                        <Badge key={index} variant="destructive" className="text-xs">
                                          <AlertTriangle className="w-3 h-3 mr-1" />
                                          {field}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                      <strong>Action Required:</strong> Please provide the missing documents or
                                      information to complete the claim processing.
                                    </p>
                                  </div>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-green-600 dark:text-green-400">
                            <CheckCircle className="w-12 h-12 mx-auto mb-4" />
                            <p className="font-medium">All processed claims are complete!</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              No missing documents or information found.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Detailed claim information cards */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Stethoscope className="w-5 h-5" />
                          Detailed Claim Information
                        </CardTitle>
                        <CardDescription>
                          Comprehensive view of extracted medical and billing information
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4">
                          {processedClaims.map((claim) => (
                            <div key={claim.id} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-semibold text-lg">{claim.fileName}</h4>
                                <div className="flex gap-2">
                                  <Button variant="outline" size="sm" onClick={() => downloadClaimData(claim, "json")}>
                                    <Download className="w-4 h-4 mr-1" />
                                    JSON
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => downloadClaimData(claim, "csv")}>
                                    <FileText className="w-4 h-4 mr-1" />
                                    CSV
                                  </Button>
                                </div>
                              </div>

                              <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Patient Information
                                    </label>
                                    <p className="text-sm">{claim.extractedData.patientName}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Policy ID
                                    </label>
                                    <p className="text-sm font-mono">{claim.extractedData.policyId}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Diagnosis
                                    </label>
                                    <p className="text-sm">{claim.extractedData.diagnosis}</p>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Provider
                                    </label>
                                    <p className="text-sm">{claim.extractedData.providerName}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Billing Code
                                    </label>
                                    <p className="text-sm font-mono">{claim.extractedData.billingCode}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                      Total Amount
                                    </label>
                                    <p className="text-sm font-semibold text-green-600">
                                      {formatCurrency(claim.extractedData.totalAmount)}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 pt-4 border-t">
                                <p className="text-xs text-gray-500">
                                  Processed on {new Date(claim.processedAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>Extracted Claim Data</CardTitle>
                      <CardDescription>Review extracted information and check for missing documents</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No claims processed yet. Upload a document to see extracted data.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="predictions" className="space-y-4">
                {processedClaims.length > 0 ? (
                  <>
                    {/* Comprehensive fraud and approval predictions display */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5" />
                          AI Risk Assessment Overview
                        </CardTitle>
                        <CardDescription>
                          Fraud detection and approval probability analysis for all processed claims
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4">
                          {processedClaims.map((claim) => {
                            const fraudRiskLevel = getRiskLevel(claim.fraudScore)
                            const approvalLevel = getRiskLevel(claim.approvalProbability)

                            return (
                              <div key={claim.id} className="border rounded-lg p-6 bg-white dark:bg-gray-800">
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    <div>
                                      <h4 className="font-semibold text-lg">{claim.fileName}</h4>
                                      <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {claim.extractedData.patientName} • {claim.extractedData.policyId}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm text-gray-500">Claim Amount</p>
                                    <p className="font-semibold text-lg">
                                      {formatCurrency(claim.extractedData.totalAmount)}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                  {/* Fraud Risk Assessment */}
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Fraud Risk Score</h5>
                                      <Badge
                                        variant={
                                          fraudRiskLevel === "high"
                                            ? "destructive"
                                            : fraudRiskLevel === "medium"
                                              ? "secondary"
                                              : "default"
                                        }
                                        className={getRiskBadgeClass(fraudRiskLevel)}
                                      >
                                        {fraudRiskLevel === "high"
                                          ? "High Risk"
                                          : fraudRiskLevel === "medium"
                                            ? "Review Required"
                                            : "Low Risk"}
                                      </Badge>
                                    </div>

                                    <div className="space-y-2">
                                      <div className="flex justify-between text-sm">
                                        <span>Risk Probability</span>
                                        <span className="font-semibold">{claim.fraudScore.toFixed(1)}%</span>
                                      </div>
                                      <Progress
                                        value={claim.fraudScore}
                                        className={`w-full h-3 ${getRiskProgressClass(fraudRiskLevel)}`}
                                      />
                                    </div>

                                    <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                      <p>
                                        <strong>Risk Factors Analyzed:</strong>
                                      </p>
                                      <ul className="list-disc list-inside space-y-0.5 ml-2">
                                        <li>Claim amount vs. policy limits</li>
                                        <li>Provider history and reputation</li>
                                        <li>Patient claim frequency</li>
                                        <li>Billing code consistency</li>
                                        <li>Geographic risk patterns</li>
                                      </ul>
                                    </div>
                                  </div>

                                  {/* Approval Probability */}
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <h5 className="font-medium text-gray-900 dark:text-white">
                                        Approval Probability
                                      </h5>
                                      <Badge
                                        variant={
                                          approvalLevel === "high"
                                            ? "default"
                                            : approvalLevel === "medium"
                                              ? "secondary"
                                              : "destructive"
                                        }
                                        className={
                                          approvalLevel === "high"
                                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                            : approvalLevel === "medium"
                                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                        }
                                      >
                                        {approvalLevel === "high"
                                          ? "Likely Approved"
                                          : approvalLevel === "medium"
                                            ? "Needs Review"
                                            : "Likely Denied"}
                                      </Badge>
                                    </div>

                                    <div className="space-y-2">
                                      <div className="flex justify-between text-sm">
                                        <span>Approval Likelihood</span>
                                        <span className="font-semibold">{claim.approvalProbability.toFixed(1)}%</span>
                                      </div>
                                      <Progress
                                        value={claim.approvalProbability}
                                        className={`w-full h-3 ${
                                          approvalLevel === "high"
                                            ? "[&>div]:bg-green-500"
                                            : approvalLevel === "medium"
                                              ? "[&>div]:bg-yellow-500"
                                              : "[&>div]:bg-red-500"
                                        }`}
                                      />
                                    </div>

                                    <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                      <p>
                                        <strong>Approval Factors:</strong>
                                      </p>
                                      <ul className="list-disc list-inside space-y-0.5 ml-2">
                                        <li>Policy coverage verification</li>
                                        <li>Medical necessity assessment</li>
                                        <li>Prior authorization status</li>
                                        <li>Network provider validation</li>
                                        <li>Claim completeness score</li>
                                      </ul>
                                    </div>
                                  </div>
                                </div>

                                {/* Recommendation Section */}
                                <div className="mt-6 pt-4 border-t">
                                  <div className="flex items-start gap-3">
                                    <div
                                      className={`w-2 h-2 rounded-full mt-2 ${
                                        fraudRiskLevel === "high" || approvalLevel === "low"
                                          ? "bg-red-500"
                                          : fraudRiskLevel === "medium" || approvalLevel === "medium"
                                            ? "bg-yellow-500"
                                            : "bg-green-500"
                                      }`}
                                    />
                                    <div className="flex-1">
                                      <p className="font-medium text-sm text-gray-900 dark:text-white mb-1">
                                        Recommended Action:
                                      </p>
                                      <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {fraudRiskLevel === "high"
                                          ? "Flag for manual fraud investigation. Require additional documentation and verification."
                                          : fraudRiskLevel === "medium"
                                            ? "Route to senior adjuster for detailed review and validation."
                                            : approvalLevel === "low"
                                              ? "Review policy terms and medical necessity. May require prior authorization."
                                              : "Process for standard approval workflow. Low risk, high approval probability."}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="mt-4 flex gap-2">
                                  <Button variant="outline" size="sm" onClick={() => downloadClaimData(claim, "json")}>
                                    <Download className="w-4 h-4 mr-1" />
                                    Export Analysis
                                  </Button>
                                  <Button variant={fraudRiskLevel === "high" ? "destructive" : "default"} size="sm">
                                    {fraudRiskLevel === "high"
                                      ? "Flag for Investigation"
                                      : fraudRiskLevel === "medium"
                                        ? "Send for Review"
                                        : "Approve Claim"}
                                  </Button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Risk Summary Dashboard */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Shield className="w-5 h-5" />
                          Risk Summary Dashboard
                        </CardTitle>
                        <CardDescription>Aggregate risk analysis and processing recommendations</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-6">
                          {/* Fraud Risk Distribution */}
                          <div className="space-y-4">
                            <h4 className="font-medium text-gray-900 dark:text-white">Fraud Risk Distribution</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                                  <span className="text-sm">High Risk</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.fraudScore > 70).length}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                                  <span className="text-sm">Medium Risk</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.fraudScore > 40 && c.fraudScore <= 70).length}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                                  <span className="text-sm">Low Risk</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.fraudScore <= 40).length}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Approval Probability Distribution */}
                          <div className="space-y-4">
                            <h4 className="font-medium text-gray-900 dark:text-white">Approval Likelihood</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                                  <span className="text-sm">Likely Approved</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.approvalProbability > 70).length}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                                  <span className="text-sm">Needs Review</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {
                                    processedClaims.filter(
                                      (c) => c.approvalProbability > 40 && c.approvalProbability <= 70,
                                    ).length
                                  }
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                                  <span className="text-sm">Likely Denied</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.approvalProbability <= 40).length}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Processing Recommendations */}
                          <div className="space-y-4">
                            <h4 className="font-medium text-gray-900 dark:text-white">Processing Queue</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <AlertTriangle className="w-4 h-4 text-red-500" />
                                  <span className="text-sm">Fraud Investigation</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {processedClaims.filter((c) => c.fraudScore > 70).length}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-yellow-500" />
                                  <span className="text-sm">Manual Review</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {
                                    processedClaims.filter(
                                      (c) =>
                                        (c.fraudScore > 40 && c.fraudScore <= 70) ||
                                        (c.approvalProbability > 40 && c.approvalProbability <= 70),
                                    ).length
                                  }
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                  <span className="text-sm">Auto-Approve</span>
                                </div>
                                <span className="text-sm font-semibold">
                                  {
                                    processedClaims.filter((c) => c.fraudScore <= 40 && c.approvalProbability > 70)
                                      .length
                                  }
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Overall Statistics */}
                        <div className="mt-6 pt-6 border-t">
                          <div className="grid md:grid-cols-4 gap-4">
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {processedClaims.length > 0
                                  ? (
                                      processedClaims.reduce((sum, c) => sum + c.fraudScore, 0) / processedClaims.length
                                    ).toFixed(1)
                                  : "0"}
                                %
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Fraud Risk</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {processedClaims.length > 0
                                  ? (
                                      processedClaims.reduce((sum, c) => sum + c.approvalProbability, 0) /
                                      processedClaims.length
                                    ).toFixed(1)
                                  : "0"}
                                %
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Approval Rate</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {formatCurrency(
                                  processedClaims.reduce((sum, c) => sum + c.extractedData.totalAmount, 0),
                                )}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Total Claim Value</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {processedClaims.filter((c) => c.fraudScore <= 40 && c.approvalProbability > 70).length}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Ready to Process</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>AI Risk Assessment</CardTitle>
                      <CardDescription>Fraud detection and approval probability analysis</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No risk analysis available. Process a claim to see predictions.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Claims</p>
                  <p className="text-2xl font-bold">{uploadedFiles.length + processedClaims.length}</p>
                </div>
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Processed</p>
                  <p className="text-2xl font-bold">{processedClaims.length}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High Risk</p>
                  <p className="text-2xl font-bold">{processedClaims.filter((c) => c.fraudScore > 70).length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Processing</p>
                  <p className="text-2xl font-bold">{processedClaims.length > 0 ? "6.5s" : "--"}</p>
                </div>
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
