# Installation Guide

This guide will walk you through setting up SenteLoans for local development or production deployment.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **pnpm** 8.x or higher (Install: `npm install -g pnpm`)
- **Git** ([Download](https://git-scm.com/))
- **Supabase Account** (Free tier available at [supabase.com](https://supabase.com))

## 🚀 Quick Start (Local Development)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/senteloans.git
cd senteloans
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Supabase Project

#### Create a New Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details:
   - **Name**: senteloans-dev (or your preferred name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to you (e.g., `eu-west-1` for Africa)
   - **Pricing Plan**: Free tier is sufficient for development

4. Wait for project to initialize (~2 minutes)

#### Get Your API Credentials

1. In your Supabase project dashboard, click **Settings** > **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - Keep this secret!

### 4. Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your favorite editor
nano .env.local  # or code .env.local
```

Fill in your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Optional: Resend for email notifications**

```env
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=onboarding@resend.dev
```

### 5. Set Up Database Schema

Run the database migration scripts in order:

#### Option A: Using Supabase Dashboard (Recommended for beginners)

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Click "New Query"
4. Copy and paste the contents of `scripts/01-create-schema.sql`
5. Click "Run" or press `Ctrl+Enter`
6. Wait for completion (should see "Success" message)
7. Repeat for `scripts/02-row-level-security.sql`

#### Option B: Using Supabase CLI (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-id

# Run migrations
supabase db push
```

#### Verify Database Setup

1. Go to **Table Editor** in Supabase dashboard
2. You should see tables like:
   - `senteloans_institutions`
   - `senteloans_users`
   - `senteloans_clients`
   - `senteloans_loans`
   - etc.

### 6. Seed Initial Data (Optional)

To populate your database with sample data for testing:

1. Go to **SQL Editor** in Supabase
2. Run `scripts/05-seed-test-data.sql` (if available)

Or create a test institution and admin user manually:

```sql
-- Create a test institution
INSERT INTO senteloans_institutions (name, type, registration_number, email, phone)
VALUES ('Test SACCO', 'SACCO', 'REG001', 'test@sacco.com', '+254700000000');

-- Get the institution_id (copy from the result)
SELECT id, name FROM senteloans_institutions;
```

### 7. Run the Development Server

```bash
pnpm dev
```

The application will start on [http://localhost:3000](http://localhost:3000)

### 8. Access the Application

**Landing Page**: [http://localhost:3000](http://localhost:3000)

**Admin Login**: [http://localhost:3000/admin-login](http://localhost:3000/admin-login)
- Create an admin account through Supabase Auth or using the signup flow

**Client Portal**: [http://localhost:3000/client-login](http://localhost:3000/client-login)

### 9. Create Your First Admin User

#### Option A: Using Supabase Dashboard

1. Go to **Authentication** > **Users** in Supabase
2. Click "Add User" > "Create new user"
3. Fill in email and password
4. Note the user UUID
5. Go to **SQL Editor** and run:

```sql
-- Replace with your institution_id and user_id
INSERT INTO senteloans_users (
  id,
  institution_id,
  email,
  first_name,
  last_name,
  role,
  status
) VALUES (
  'user-uuid-from-auth',
  'your-institution-id',
  'admin@test.com',
  'Admin',
  'User',
  'ADMIN',
  'ACTIVE'
);
```

#### Option B: Through the Application

Some institutions may have self-registration enabled. Check your institution settings.

## 🧪 Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode (for development)
pnpm test:watch

# Run tests with coverage report
pnpm test:coverage
```

## 📦 Production Deployment

### Deploy to Vercel (Recommended)

#### 1. Prepare Production Supabase Project

Create a separate Supabase project for production (don't use your dev project!):

1. Create new project in Supabase
2. Run migration scripts on production database
3. Configure production RLS policies
4. Note down production API credentials

#### 2. Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel
```

Or use the Vercel Dashboard:

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure environment variables (see below)
5. Click "Deploy"

#### 3. Configure Environment Variables in Vercel

In Vercel Dashboard > Settings > Environment Variables, add:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-prod-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-prod-anon-key
SUPABASE_URL=https://your-prod-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-prod-service-key
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NODE_ENV=production
```

#### 4. Set Up Custom Domain (Optional)

1. In Vercel Dashboard > Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` to your custom domain

### Deploy to Other Platforms

SenteLoans can be deployed to any platform that supports Next.js:

- **Netlify**: Use `next export` for static deployment or Netlify's Next.js runtime
- **Railway**: Direct deployment from GitHub
- **DigitalOcean App Platform**: Docker or buildpack deployment
- **AWS Amplify**: Connect GitHub repository
- **Self-hosted**: Use Docker or PM2

## 🔧 Configuration

### Database Configuration

All database tables use the prefix `senteloans_` to avoid conflicts. The schema includes:

- **Multi-tenancy**: Institution-based data isolation
- **Row Level Security**: Enforced on all tables
- **Audit Logging**: Automatic tracking of sensitive operations
- **Soft Deletes**: Most tables use `deleted_at` instead of hard deletes

### Email Configuration (Resend)

To enable email notifications:

1. Sign up at [resend.com](https://resend.com)
2. Verify your sending domain or use `onboarding@resend.dev` for testing
3. Create an API key in the Resend Dashboard
4. Add to environment variables:
   ```env
   RESEND_API_KEY=your-key
   RESEND_FROM_EMAIL=onboarding@resend.dev
   CONTACT_EMAIL=info@senteloans.com
   ```

### File Storage Configuration (Vercel Blob)

KYC documents, profile photos, and other user uploads are stored in Vercel Blob Storage:

#### Setup Vercel Blob Storage

1. **Create a Vercel Account** (if you haven't already)
   - Go to [vercel.com](https://vercel.com) and sign up

2. **Create a Blob Store**
   - In Vercel Dashboard, go to **Storage**
   - Click **Create Database**
   - Select **Blob**
   - Choose your project (or create a new one)
   - Click **Create**

3. **Get Your Token**
   - In the Blob store dashboard, go to **Settings** tab
   - Find **Read/Write Token**
   - Click **Copy** to copy the token

4. **Add to Environment Variables**
   ```env
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_xxxxxxxxxxxxx
   ```

#### File Storage Structure

Files are organized by prefix:
- `kyc/{institution_id}/{client_id}/` - KYC documents
- `profiles/{institution_id}/{client_id}/` - Profile photos

#### Important Notes

- **Vercel Blob** is used instead of Supabase Storage for better integration with Vercel deployments
- Files are automatically uploaded via the API route `/api/vercel_blob/upload`
- Access control is managed at the application level through authentication checks
- For production, consider setting up [Blob usage limits](https://vercel.com/docs/storage/vercel-blob/usage-and-pricing)

## 🌍 African Market Considerations

### Low Bandwidth Optimization

- Images are optimized using Next.js Image component
- Consider using a CDN (Cloudflare, CloudFront)
- Enable Vercel's Edge Network for faster delivery

### Mobile Money Integration (Future)

To integrate M-PESA or Airtel Money:

1. Register with provider's developer portal
2. Get API credentials
3. Add to environment variables
4. Implement webhook handlers for payment confirmations

### USSD Support (Future)

For USSD access:

1. Partner with telecom provider
2. Register USSD short code
3. Set up USSD gateway
4. Implement USSD menu handlers

## 🐛 Troubleshooting

### Common Issues

#### "Invalid JWT" or Authentication Errors

**Solution**: 
- Check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
- Ensure you're using the correct project (dev vs prod)
- Clear browser cookies and try again

#### "Permission Denied" Database Errors

**Solution**:
- Ensure RLS policies are properly configured
- Check that user has correct role in `senteloans_users` table
- Verify `institution_id` matches in both auth and database

#### Database Connection Errors

**Solution**:
- Verify Supabase project is active (not paused)
- Check internet connection
- Ensure API keys are not expired

#### Build Errors

**Solution**:
```bash
# Clear Next.js cache
rm -rf .next

# Clear node modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Try building again
pnpm build
```

### Getting Help

- **GitHub Issues**: Report bugs and request features
- **GitHub Discussions**: Ask questions and share ideas
- **Documentation**: Check README.md and other docs

## 📚 Next Steps

After installation:

1. **Review Security**: Read [SECURITY.md](./SECURITY.md)
2. **Understand Contributing**: Read [CONTRIBUTING.md](./CONTRIBUTING.md)
3. **Explore Features**: Check out the demo data and test different user roles
4. **Customize**: Adjust settings for your institution's needs
5. **Deploy**: Follow production deployment guide above

## 🔄 Updating SenteLoans

To update to the latest version:

```bash
# Fetch latest changes
git fetch origin main

# Merge changes
git merge origin/main

# Install any new dependencies
pnpm install

# Run new migrations (if any)
# Check scripts/ folder for new migration files
```

## 📞 Support

Need help? Here's where to find it:

- **Documentation**: Check the docs in this repository
- **GitHub Issues**: For bug reports and feature requests
- **GitHub Discussions**: For questions and community support
- **Contributing Guide**: [CONTRIBUTING.md](./CONTRIBUTING.md)

---

**Happy coding! 🚀 Let's empower African financial institutions together!**
