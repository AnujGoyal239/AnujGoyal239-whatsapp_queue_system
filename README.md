# Hospital Queue Management System

A comprehensive hospital queue management system built with Next.js, featuring WhatsApp integration, AI-powered triage, and real-time appointment scheduling.

## Features

- **Patient Management**: Complete patient registration and appointment booking
- **WhatsApp Integration**: Automated patient communication via WhatsApp Business API
- **AI-Powered Triage**: Intelligent symptom analysis using Google Gemini AI
- **Real-time Queue Management**: Live queue updates and appointment tracking
- **Doctor Dashboard**: Comprehensive admin interface for healthcare providers
- **Smart Scheduling**: Automated appointment slot generation and availability management
- **Voice Integration**: OpenAI Whisper for voice message transcription
- **Secure Authentication**: Clerk-based authentication system

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Cache**: Redis
- **Authentication**: Clerk
- **AI Services**: Google Gemini AI, OpenAI Whisper
- **Communication**: WhatsApp Business API
- **Testing**: Jest, Supertest
- **Deployment**: Docker, GitHub Actions CI/CD

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Redis server
- WhatsApp Business API access
- Google Gemini API key
- OpenAI API key (optional, for voice features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hospital-queue
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   # Database
   DATABASE_URL=postgresql://username:password@localhost:5432/hospital_db
   DIRECT_URL=postgresql://username:password@localhost:5432/hospital_db

   # Redis
   REDIS_URL=redis://localhost:6379

   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   # WhatsApp Business API
   WHATSAPP_VERIFY_TOKEN=your_webhook_verify_token
   WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   WHATSAPP_APP_SECRET=your_app_secret

   # AI Services
   GEMINI_API_KEY=your_gemini_api_key
   OPENAI_API_KEY=your_openai_api_key

   # Application
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NODE_ENV=development
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run database migrations
   npm run prisma:migrate
   
   # Seed the database (optional)
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the application.

### Docker Setup

1. **Using Docker Compose**
   ```bash
   # Copy environment file
   cp .env.example .env.docker
   
   # Update .env.docker with your configuration
   # Start all services
   docker-compose up -d
   ```

## Project Structure

```
hospital-queue/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (admin)/           # Admin dashboard pages
│   │   ├── api/               # API routes
│   │   └── login/             # Authentication pages
│   ├── components/            # React components
│   │   ├── dashboard/         # Dashboard-specific components
│   │   ├── forms/             # Form components
│   │   ├── layout/            # Layout components
│   │   └── ui/                # Reusable UI components
│   ├── context/               # React context providers
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   │   ├── ai/                # AI service integrations
│   │   ├── auth/              # Authentication utilities
│   │   ├── booking/           # Booking engine
│   │   ├── cache/             # Redis cache utilities
│   │   ├── db/                # Database utilities
│   │   ├── triage/            # Triage engine
│   │   └── utils/             # General utilities
│   └── types/                 # TypeScript type definitions
├── prisma/                    # Database schema and migrations
├── tests/                     # Test files
│   ├── integration/           # Integration tests
│   └── unit/                  # Unit tests
└── public/                    # Static assets
```

## API Endpoints

### Authentication
- `GET /api/auth/me` - Get current user information

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/[id]/status` - Update appointment status
- `POST /api/appointments/[id]/notes` - Add appointment notes

### Doctors
- `GET /api/doctors` - List doctors
- `POST /api/doctors` - Create new doctor
- `PUT /api/doctors/[id]` - Update doctor information

### Schedule
- `GET /api/schedule` - Get schedule information
- `GET /api/schedule/availability` - Check availability

### Dashboard
- `GET /api/dashboard/today` - Get today's dashboard data

### WhatsApp Webhook
- `POST /api/webhook/whatsapp` - Handle WhatsApp messages

### Health Check
- `GET /api/health` - Application health status

## Key Features

### WhatsApp Integration
- Automated patient communication
- Appointment confirmations and reminders
- Queue status updates
- Voice message transcription

### AI-Powered Triage
- Symptom analysis using Google Gemini AI
- Priority assignment based on urgency
- Keyword-based triage mapping

### Smart Booking Engine
- Automated slot generation
- Availability checking
- Token-based appointment system
- Queue management

### Admin Dashboard
- Real-time queue monitoring
- Doctor management
- Appointment tracking
- Patient communication history

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Run specific test types
npm run test:unit
npm run test:integration
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

## Environment Variables

See `.env.example` for all required environment variables. Key variables include:

- **DATABASE_URL**: PostgreSQL connection string
- **REDIS_URL**: Redis connection string
- **CLERK_SECRET_KEY**: Clerk authentication secret
- **WHATSAPP_ACCESS_TOKEN**: WhatsApp Business API token
- **GEMINI_API_KEY**: Google Gemini AI API key

## Deployment

### Production Build
```bash
npm run build
npm run start
```

### Docker Deployment
```bash
docker build -t hospital-queue .
docker run -p 3000:3000 hospital-queue
```

### CI/CD
The project includes GitHub Actions workflows for:
- Automated testing
- Type checking
- Linting
- Docker image building
- Deployment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

This project is private and proprietary.
