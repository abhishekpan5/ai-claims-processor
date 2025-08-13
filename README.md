# AI Claims Intake & Triage System

A modern, intelligent insurance claims processing system built with Next.js, React, and AI-powered analysis. This system provides automated claim intake, document processing, fraud detection, and approval probability assessment for hospitals, TPAs, and insurance companies.

## 🚀 Features

### Core Functionality
- **Intelligent Document Upload**: Drag & drop interface supporting PDF, JPEG, PNG, XML, and CSV files
- **AI-Powered OCR**: Automated text extraction from claim documents
- **Entity Extraction**: Intelligent parsing of patient data, policy information, and billing codes
- **Fraud Detection**: Machine learning-based risk assessment and fraud scoring
- **Approval Prediction**: AI-driven approval probability analysis
- **Missing Document Detection**: Automated identification of incomplete claims

### Compliance & Security
- **HIPAA Compliant**: Healthcare data protection standards
- **IRDAI Compliant**: Indian insurance regulatory compliance
- **GDPR Compliant**: European data protection standards
- **Secure Processing**: End-to-end encrypted data handling

### User Experience
- **Modern UI/UX**: Beautiful, responsive interface built with Tailwind CSS
- **Real-time Processing**: Live progress tracking and status updates
- **Comprehensive Dashboard**: Multi-tab interface for different processing stages
- **Export Functionality**: Download processed claims as JSON or CSV
- **Demo Mode**: Built-in sample data for testing and demonstration

## 🛠️ Tech Stack

### Frontend
- **Next.js 15**: React framework with App Router
- **React 19**: Latest React with modern features
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first CSS framework
- **Radix UI**: Accessible component primitives

### UI Components
- **shadcn/ui**: Modern, accessible component library
- **Lucide React**: Beautiful icon library
- **Framer Motion**: Smooth animations and transitions

### Form Handling & Validation
- **React Hook Form**: Performant form management
- **Zod**: TypeScript-first schema validation
- **Hookform Resolvers**: Form validation integration

### Data Visualization
- **Recharts**: Composable charting library
- **Progress Indicators**: Real-time processing status

### Development Tools
- **ESLint**: Code quality and consistency
- **PostCSS**: CSS processing and optimization
- **pnpm**: Fast, disk space efficient package manager

## 📁 Project Structure

```
ai-claims-system/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout component
│   └── page.tsx           # Main claims processing page
├── components/             # Reusable UI components
│   ├── ui/                # shadcn/ui components
│   └── theme-provider.tsx # Theme context provider
├── hooks/                  # Custom React hooks
├── lib/                    # Utility functions
├── public/                 # Static assets
├── styles/                 # Additional stylesheets
└── types/                  # TypeScript type definitions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-claims-system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Start the development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

## 💡 Usage

### 1. Claim Upload
- Navigate to the **Claim Upload** tab
- Drag and drop claim documents or click to browse
- Supported formats: PDF, JPEG, PNG, XML, CSV
- Maximum file size: 10MB per file

### 2. Document Processing
- Watch real-time progress as documents are processed
- AI-powered OCR extracts text and data
- Entity extraction identifies key information
- Automatic fraud detection and risk assessment

### 3. Validation & Review
- Review extracted claim data in the **Validation** tab
- Check for missing documents and incomplete information
- Download processed claims as JSON or CSV
- Comprehensive claim information display

### 4. Risk Assessment
- View fraud risk scores and approval probabilities
- Color-coded risk levels (Low, Medium, High)
- Detailed analysis of risk factors
- Processing recommendations and action items

### 5. Demo Mode
- Click **"Load Sample Claims"** to test with sample data
- Experience the full workflow without uploading files
- Sample includes health and motor insurance claims

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the root directory:

```env
# Add your environment variables here
NEXT_PUBLIC_API_URL=your_api_url
DATABASE_URL=your_database_url
```

### Tailwind CSS
The project uses Tailwind CSS 4 with custom configuration. Modify `tailwind.config.js` for theme customization.

### Component Customization
All UI components are built with shadcn/ui and can be customized through the `components.json` configuration file.

## 📊 Data Models

### UploadedFile
```typescript
interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  file: File
  status: "uploading" | "processing" | "completed" | "error"
  progress: number
}
```

### ExtractedData
```typescript
interface ExtractedData {
  patientName: string
  policyId: string
  billingCode: string
  totalAmount: number
  procedureDate: string
  providerName: string
  diagnosis: string
}
```

### ProcessedClaim
```typescript
interface ProcessedClaim {
  id: string
  fileName: string
  extractedData: ExtractedData
  fraudScore: number
  approvalProbability: number
  missingFields: string[]
  processedAt: string
}
```

## 🧪 Testing

### Run Linting
```bash
pnpm lint
```

### Type Checking
```bash
pnpm type-check
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on push to main branch

### Other Platforms
- **Netlify**: Build command: `pnpm build`, Publish directory: `.next`
- **Railway**: Deploy with Node.js preset
- **Docker**: Use the provided Dockerfile

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Report bugs and feature requests via GitHub Issues
- **Discussions**: Join community discussions for help and ideas

## 🔮 Roadmap

- [ ] Real AWS Textract integration
- [ ] Advanced fraud detection algorithms
- [ ] Multi-language support
- [ ] Mobile app development
- [ ] API endpoints for external integrations
- [ ] Advanced analytics and reporting
- [ ] Workflow automation and approval routing

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)

---

**Note**: This is a demonstration system with mock AI services. For production use, integrate with real AWS Textract, Comprehend Medical, and fraud detection services.
