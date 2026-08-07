# AWS Deployment Guide (Mini ERP)

This guide outlines how to deploy the Mini ERP + CRM Operations Portal to Amazon Web Services (AWS) using a modern, scalable architecture.

## 🏗️ Architecture Overview
1. **Frontend**: AWS S3 for static hosting + Amazon CloudFront (CDN)
2. **Backend**: AWS Elastic Beanstalk (Node.js) or Amazon EC2
3. **Database**: Amazon RDS (PostgreSQL)

---

## 1. Database Setup (Amazon RDS)
For production, we switch from SQLite back to PostgreSQL.
1. Navigate to the **Amazon RDS** console.
2. Click **Create database**.
3. Select **PostgreSQL** (version 15+).
4. Under Templates, select **Free tier** or **Production** depending on your budget.
5. Set the master username (e.g., `postgres`) and a strong password.
6. Make sure to place the RDS instance in a VPC and configure the Security Group to allow inbound traffic on port `5432` from your backend's IP/Security Group.
7. Note down the **Endpoint URL**.

---

## 2. Backend Setup (AWS Elastic Beanstalk)

Elastic Beanstalk is the easiest way to deploy a Node.js API without managing the underlying EC2 instances manually.

### Prepare the Code
1. In your `backend` directory, update `.env` to point to the RDS PostgreSQL instance:
   ```env
   DATABASE_URL="postgresql://username:password@rds-endpoint-url:5432/minierp"
   NODE_ENV="production"
   ```
2. Revert `backend/prisma/schema.prisma` provider to `postgresql`.
3. Run `npm run build` to compile TypeScript to JavaScript (creates a `/dist` folder).
4. Create a `.zip` file containing:
   - `dist/` folder
   - `prisma/` folder
   - `package.json`
   - `package-lock.json`
   - `.npmrc` (if applicable)
   *(Do NOT include `node_modules` or `.ts` files).*

### Deploy via AWS Console
1. Navigate to **Elastic Beanstalk** > **Create Application**.
2. Select **Web server environment**.
3. Platform: **Node.js** (Version 18+).
4. Application code: Upload the `.zip` file you created.
5. In **Configuration**, add your Environment Variables (from your `.env` file).
6. Under **Instances**, configure a start command. By default, EB looks for `npm start`, which is already configured in our `package.json` as `node dist/server.js`.
7. Click **Create environment**. Wait for the API to go live and note the URL.

---

## 3. Frontend Setup (S3 + CloudFront)

### Prepare the Code
1. In your `frontend` directory, create a `.env.production` file:
   ```env
   VITE_API_URL="https://your-elastic-beanstalk-api-url.com/api"
   ```
2. Run the build command:
   ```bash
   npm run build
   ```
   *This generates a `/dist` folder containing the static HTML/CSS/JS files.*

### Deploy to S3
1. Navigate to **Amazon S3** > **Create bucket**.
2. Uncheck **Block all public access** (you'll need to serve the website).
3. Open the bucket > **Properties** > Enable **Static website hosting**.
4. Set the Index document to `index.html` and Error document to `index.html` (crucial for React Router).
5. Open the bucket > **Permissions** > Add a Bucket Policy to allow public read access:
   ```json
   {
       "Version": "2012-10-17",
       "Statement": [
           {
               "Sid": "PublicReadGetObject",
               "Effect": "Allow",
               "Principal": "*",
               "Action": "s3:GetObject",
               "Resource": "arn:aws:s3:::your-bucket-name/*"
           }
       ]
   }
   ```
6. Upload the contents of your `frontend/dist` folder into the bucket.

### Add CloudFront (Optional but Recommended)
1. Go to **CloudFront** > **Create Distribution**.
2. Origin Domain: Select your S3 Bucket website endpoint.
3. Viewer Protocol Policy: **Redirect HTTP to HTTPS**.
4. Create Distribution. CloudFront will give you a globally distributed, fast `https://` URL for your frontend!

---

## 🎉 Final Checks
- Visit your CloudFront URL.
- Test the login to ensure the frontend successfully communicates with your Elastic Beanstalk backend.
- Ensure CORS on the backend allows requests from your CloudFront domain (Update `app.ts` CORS settings).
