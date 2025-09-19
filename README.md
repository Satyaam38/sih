# CivicFix - Community Issue Reporting Platform

A modern, anonymous civic issue reporting platform built with React, Next.js, and Firebase. Citizens can report community problems like road issues, water problems, electricity outages, and more - no sign-up required.

## ✨ Features

- **Anonymous Reporting** - No authentication required, report issues instantly
- **Real-time Updates** - Live dashboard with instant issue updates
- **Image Upload** - Attach photos to illustrate problems
- **Geolocation** - Optional location capture for precise issue reporting
- **Community Upvoting** - Let the community prioritize important issues
- **Status Management** - Track issues from submission to resolution
- **Modern UI** - Dark theme with stunning visual design
- **Mobile Responsive** - Works perfectly on all devices

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Firebase project with Firestore and Storage enabled

### 1. Clone and Install

\`\`\`bash
git clone <your-repo-url>
cd civic-app
npm install
\`\`\`

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or use existing one
3. Enable **Firestore Database** (start in production mode)
4. Enable **Storage** (default settings)
5. Go to Project Settings → General → Your apps
6. Add a web app and copy the config

### 3. Environment Configuration

Create a `.env.local` file in the root directory:

\`\`\`env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
\`\`\`

### 4. Firebase Security Rules

**Firestore Rules** (Firebase Console → Firestore → Rules):

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Issues collection - public read, authenticated write
    match /issues/{issueId} {
      allow read: if true; // Public read access
      allow create: if true; // Anyone can create issues
      allow update: if true; // Anyone can update (for upvoting and status changes)
      allow delete: if false; // No deletes allowed
    }
  }
}
\`\`\`

**Storage Rules** (Firebase Console → Storage → Rules):

\`\`\`javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /issues/{allPaths=**} {
      allow read: if true; // Public read access
      allow write: if true; // Anyone can upload images
      allow delete: if false; // No deletes allowed
    }
  }
}
\`\`\`

### 5. Run the Application

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Usage

### For Citizens

1. **Report Issues**: Fill out the form with issue details
2. **Add Photos**: Optional image upload to illustrate problems
3. **Add Location**: Optional geolocation for precise reporting
4. **Upvote Issues**: Support important community issues
5. **Track Progress**: See real-time status updates

### For Officials/Administrators

1. **Dashboard**: View all reported issues with filtering and search
2. **Status Management**: Update issue status (Submitted → In Progress → Resolved)
3. **Analytics**: View community statistics and issue breakdowns
4. **Priority Management**: See most upvoted issues first

## 🏗️ Project Structure

\`\`\`
civic-app/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard page
│   ├── globals.css        # Global styles with dark theme
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── dashboard-stats.tsx
│   ├── footer.tsx
│   ├── image-preview.tsx
│   ├── issue-management.tsx
│   ├── issues-feed.tsx
│   ├── location-picker.tsx
│   ├── navigation.tsx
│   ├── report-form.tsx
│   └── upvote-button.tsx
├── lib/
│   ├── firebase.ts       # Firebase configuration
│   └── utils.ts         # Utility functions
└── hooks/               # Custom React hooks
\`\`\`

## 🎨 Design Features

- **Dark Theme**: Modern dark UI with green accents
- **Grid Pattern Background**: Subtle tech-inspired visual elements
- **Responsive Design**: Mobile-first approach
- **Smooth Animations**: Micro-interactions and loading states
- **Accessible**: Proper ARIA labels and semantic HTML

## 🔧 Technology Stack

- **Frontend**: React 19, Next.js 14, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Backend**: Firebase Firestore (NoSQL database)
- **Storage**: Firebase Storage (image uploads)
- **Real-time**: Firestore real-time listeners
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📊 Data Structure

### Issues Collection

\`\`\`typescript
interface Issue {
  id: string
  title: string
  description: string
  category: 'road' | 'electricity' | 'water' | 'garbage' | 'safety' | 'other'
  imageUrl?: string
  location?: { lat: number; lng: number; address?: string }
  status: 'submitted' | 'in-progress' | 'resolved' | 'rejected'
  upvotes: number
  upvoters: string[] // Session IDs for anonymous upvoting
  createdAt: Timestamp
  anonymous: boolean
}
\`\`\`

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repo to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

The app works on any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for your community!

## 🆘 Support

If you encounter any issues:

1. Check that all environment variables are set correctly
2. Verify Firebase project configuration
3. Ensure Firestore and Storage are enabled
4. Check browser console for error messages

## 🌟 Features Roadmap

- [ ] Email notifications for status updates
- [ ] Advanced filtering and search
- [ ] Issue categories customization
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Integration with city management systems

---

**Built with ❤️ for communities everywhere**
"# sih" 
