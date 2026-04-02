# 🎮 Click Score Game — 3-Tier Web Application

A full-stack, browser-based click score game built with the **MERN stack** (MongoDB · Express · React · Node.js), containerised with Docker, and deployable on Kubernetes.

---

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    3-TIER ARCHITECTURE                      │
├──────────────┬──────────────────────┬───────────────────────┤
│  Tier 1      │  Tier 2              │  Tier 3               │
│  FRONTEND    │  BACKEND             │  DATABASE             │
│  React.js    │  Node.js + Express   │  MongoDB              │
│  Port: 3000  │  Port: 5000          │  Port: 27017          │
│  (Nginx)     │  REST API            │  (scores collection)  │
└──────────────┴──────────────────────┴───────────────────────┘
```

## 📁 Project Structure

```
3-tier-mongodb-application/
├── frontend/                   # React.js application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js              # Main game component
│   │   ├── App.css             # Custom styles
│   │   └── index.js            # React entry point
│   ├── Dockerfile              # Multi-stage: build + nginx
│   ├── nginx.conf              # Nginx config with API proxy
│   └── package.json
│
├── backend/                    # Node.js + Express API
│   ├── models/
│   │   └── Score.js            # Mongoose schema
│   ├── routes/
│   │   └── scores.js           # REST API routes
│   ├── server.js               # Express entry point
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
│
├── k8s/                        # Kubernetes manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secret.yaml
│   ├── mongodb-pvc.yaml
│   ├── mongodb-deployment.yaml
│   ├── mongodb-service.yaml
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Option 1 — Run WITHOUT Docker Compose (Manual Docker)

Run each container individually and connect them via a shared Docker network.

### Prerequisites
- Docker Desktop installed and running

### Step 1 — Create a shared Docker network

```bash
docker network create clickgame-network
```

### Step 2 — Start MongoDB

```bash
docker run -d \
  --name clickgame-mongodb \
  --network clickgame-network \
  -p 27017:27017 \
  -v clickgame_mongo_data:/data/db \
  mongo:7.0
```

### Step 3 — Build and run the Backend

```bash
# Navigate to backend folder
cd backend

# Build the Docker image
docker build -t clickgame-backend .

# Run the container
docker run -d \
  --name clickgame-backend \
  --network clickgame-network \
  -p 5000:5000 \
  -e PORT=5000 \
  -e MONGO_URI=mongodb://clickgame-mongodb:27017/clickgame \
  clickgame-backend
```

### Step 4 — Build and run the Frontend

```bash
# Navigate to frontend folder
cd ../frontend

# Build the Docker image
docker build -t clickgame-frontend .

# Run the container
docker run -d \
  --name clickgame-frontend \
  --network clickgame-network \
  -p 3000:80 \
  clickgame-frontend
```

### Step 5 — Verify all containers are running

```bash
docker ps
```

You should see three containers: `clickgame-mongodb`, `clickgame-backend`, `clickgame-frontend`.

### ✅ Access the Application

| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:3000            |
| Backend   | http://localhost:5000/health     |
| MongoDB   | mongodb://localhost:27017        |

### Stop & Clean Up

```bash
docker stop clickgame-frontend clickgame-backend clickgame-mongodb
docker rm clickgame-frontend clickgame-backend clickgame-mongodb
docker network rm clickgame-network
docker volume rm clickgame_mongo_data
```

---

## 🐳 Option 2 — Run WITH Docker Compose (Recommended)

### Prerequisites
- Docker Desktop (includes Docker Compose v2)

### Step 1 — Clone / enter the project root

```bash
cd 3-tier-mongodb-application
```

### Step 2 — Start all services

```bash
# Build images and start all 3 services in detached mode
docker compose up --build -d
```

### Step 3 — Check status

```bash
docker compose ps
docker compose logs -f          # Follow all logs
docker compose logs backend     # Backend logs only
```

### ✅ Access the Application

| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:3000            |
| Backend   | http://localhost:5000/health     |
| MongoDB   | mongodb://localhost:27017        |

### Stop services

```bash
docker compose down             # Stop and remove containers
docker compose down -v          # Also remove volumes (deletes DB data)
```

### Rebuild after code changes

```bash
docker compose up --build -d
```

---

## 🏗️ Build Docker Images & Push to Docker Hub

> Docker Hub username: **atique123**

### Step 1 — Log in to Docker Hub

```bash
docker login
# Enter your Docker Hub username: atique123
# Enter your password or access token
```

### Step 2 — Build the Backend image

```bash
cd backend

docker build -t atique123/clickgame-backend:latest .

# Also tag with a version
docker build -t atique123/clickgame-backend:v1.0 .
```

### Step 3 — Build the Frontend image

```bash
cd ../frontend

docker build -t atique123/clickgame-frontend:latest .

# Also tag with a version
docker build -t atique123/clickgame-frontend:v1.0 .
```

### Step 4 — Push images to Docker Hub

```bash
# Push backend
docker push atique123/clickgame-backend:latest
docker push atique123/clickgame-backend:v1.0

# Push frontend
docker push atique123/clickgame-frontend:latest
docker push atique123/clickgame-frontend:v1.0
```

### Step 5 — Verify on Docker Hub

Visit:
- https://hub.docker.com/r/atique123/clickgame-backend
- https://hub.docker.com/r/atique123/clickgame-frontend

### Step 6 — Pull and run published images (on any machine)

```bash
# Create network
docker network create clickgame-network

# Start MongoDB
docker run -d --name clickgame-mongodb --network clickgame-network \
  -v clickgame_mongo_data:/data/db mongo:7.0

# Start Backend (using published image)
docker run -d --name clickgame-backend --network clickgame-network \
  -p 5000:5000 \
  -e MONGO_URI=mongodb://clickgame-mongodb:27017/clickgame \
  atique123/clickgame-backend:latest

# Start Frontend (using published image)
docker run -d --name clickgame-frontend --network clickgame-network \
  -p 3000:80 \
  atique123/clickgame-frontend:latest
```

---

## ☸️ Kubernetes Deployment (K8s)

### Prerequisites

- A running Kubernetes cluster:
  - **Local**: [Minikube](https://minikube.sigs.k8s.io/) or [kind](https://kind.sigs.k8s.io/)
  - **Cloud**: AWS EKS, GCP GKE, Azure AKS
- `kubectl` CLI installed and configured
- Docker images pushed to Docker Hub (see section above)

---

### Step 1 — Install Minikube (local development)

```bash
# Linux
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# macOS (Homebrew)
brew install minikube

# Start the cluster
minikube start --driver=docker
```

### Step 2 — Install kubectl

```bash
# Linux
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# macOS (Homebrew)
brew install kubectl

# Verify
kubectl version --client
```

---

### Step 3 — Apply all Kubernetes manifests

Apply in order: namespace → storage → database → backend → frontend

```bash
# From the project root directory
cd 3-tier-mongodb-application

# 1. Create namespace
kubectl apply -f k8s/namespace.yaml

# 2. Create ConfigMap and Secret
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml

# 3. Create PersistentVolumeClaim for MongoDB
kubectl apply -f k8s/mongodb-pvc.yaml

# 4. Deploy MongoDB
kubectl apply -f k8s/mongodb-deployment.yaml
kubectl apply -f k8s/mongodb-service.yaml

# 5. Deploy Backend
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml

# 6. Deploy Frontend
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

**Or apply everything at once:**

```bash
kubectl apply -f k8s/
```

---

### Step 4 — Verify deployments

```bash
# Check all resources in the namespace
kubectl get all -n clickgame

# Check pods are Running
kubectl get pods -n clickgame

# Check services
kubectl get services -n clickgame

# Check persistent volume claim
kubectl get pvc -n clickgame

# Describe a pod if there are issues
kubectl describe pod <pod-name> -n clickgame

# View pod logs
kubectl logs <pod-name> -n clickgame
```

Expected output:
```
NAME                                    READY   STATUS    RESTARTS
pod/mongodb-xxxx-xxxxx                  1/1     Running   0
pod/backend-xxxx-xxxxx                  1/1     Running   0
pod/backend-xxxx-yyyyy                  1/1     Running   0
pod/frontend-xxxx-xxxxx                 1/1     Running   0
pod/frontend-xxxx-yyyyy                 1/1     Running   0
```

---

### Step 5 — Access the Application

**Minikube:**
```bash
# Get the URL for the frontend service
minikube service frontend-service -n clickgame

# Or tunnel to expose services locally
minikube tunnel
# Then visit: http://localhost:80
```

**NodePort (any cluster):**
```bash
# Get the node IP
kubectl get nodes -o wide

# Access at: http://<NODE_IP>:30080
```

**Cloud providers (LoadBalancer):**
Change `type: NodePort` to `type: LoadBalancer` in `k8s/frontend-service.yaml`, then:
```bash
kubectl get service frontend-service -n clickgame
# EXTERNAL-IP will be assigned by the cloud provider
```

---

### Step 6 — Update deployment with a new image version

```bash
# After pushing a new image to Docker Hub
kubectl set image deployment/backend backend=atique123/clickgame-backend:v2.0 -n clickgame
kubectl set image deployment/frontend frontend=atique123/clickgame-frontend:v2.0 -n clickgame

# Monitor rollout
kubectl rollout status deployment/backend -n clickgame

# Rollback if needed
kubectl rollout undo deployment/backend -n clickgame
```

---

### Step 7 — Scale deployments

```bash
# Scale backend to 3 replicas
kubectl scale deployment backend --replicas=3 -n clickgame

# Scale frontend to 3 replicas
kubectl scale deployment frontend --replicas=3 -n clickgame
```

---

### Step 8 — Delete all K8s resources

```bash
# Delete everything in the namespace
kubectl delete namespace clickgame

# Or delete individual resources
kubectl delete -f k8s/
```

---

## 🐧 Install MongoDB on Ubuntu

### Method 1 — Install MongoDB 7.0 Community Edition

```bash
# Step 1: Import MongoDB public GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg \
   --dearmor

# Step 2: Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Step 3: Reload package database
sudo apt-get update

# Step 4: Install MongoDB
sudo apt-get install -y mongodb-org

# Step 5: Start and enable MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod

# Step 6: Verify MongoDB is running
sudo systemctl status mongod
```

### Connect to MongoDB shell

```bash
mongosh
```

### Method 2 — Run MongoDB via Docker (no installation needed)

```bash
# Pull and run MongoDB container
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v ~/mongodb_data:/data/db \
  mongo:7.0

# Connect using mongosh
docker exec -it mongodb mongosh
```

### Basic MongoDB Commands

```javascript
// Show all databases
show dbs

// Use the clickgame database
use clickgame

// Show collections
show collections

// View all scores
db.scores.find().pretty()

// View top 10 scores sorted by score descending
db.scores.find().sort({ score: -1 }).limit(10)

// Delete all scores (reset leaderboard)
db.scores.deleteMany({})
```

### Uninstall MongoDB (Ubuntu)

```bash
sudo service mongod stop
sudo apt-get purge mongodb-org*
sudo rm -r /var/log/mongodb /var/lib/mongodb
```

---

## 🔌 API Reference

### POST `/api/submit-score`

Save a player's score.

**Request Body:**
```json
{
  "username": "PlayerOne",
  "score": 42
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Score submitted successfully!",
  "data": {
    "_id": "...",
    "username": "PlayerOne",
    "score": 42,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### GET `/api/leaderboard`

Return the top 10 scores.

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    { "_id": "...", "username": "PlayerOne", "score": 95, "createdAt": "..." },
    { "_id": "...", "username": "PlayerTwo", "score": 78, "createdAt": "..." }
  ]
}
```

---

### GET `/health`

Backend health check.

**Response (200):**
```json
{ "status": "OK", "message": "Backend is running" }
```

---

## 🛠️ Local Development (Without Docker)

### Prerequisites

- Node.js v18+ and npm
- MongoDB running locally or MongoDB Atlas

### Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env: set MONGO_URI=mongodb://localhost:27017/clickgame

# Start in development mode (auto-reload)
npm run dev

# Or start normally
npm start
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server (hot reload on port 3000)
npm start
```

> The `"proxy": "http://localhost:5000"` in `package.json` forwards `/api` calls to the backend during development.

---

## 🔧 Environment Variables

### Backend (`.env`)

| Variable    | Default                                | Description              |
|-------------|----------------------------------------|--------------------------|
| `PORT`      | `5000`                                 | Server port              |
| `MONGO_URI` | `mongodb://localhost:27017/clickgame`  | MongoDB connection string |

---

## ❓ Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoServerError: connection refused` | Ensure MongoDB is running. Check `MONGO_URI` is correct. |
| Frontend shows "Failed to load leaderboard" | Ensure backend is running on port 5000. Check CORS. |
| Docker containers can't communicate | Ensure all containers are on the same Docker network. |
| K8s pods in `CrashLoopBackOff` | Run `kubectl logs <pod-name> -n clickgame` to see the error. |
| Minikube image not found | Run `minikube image load <image-name>` or push to Docker Hub first. |
| Port 27017 already in use | Stop local MongoDB: `sudo systemctl stop mongod` |

---

## 📦 Tech Stack

| Layer     | Technology          | Version |
|-----------|---------------------|---------|
| Frontend  | React.js            | 18.x    |
| UI        | Bootstrap           | 5.x     |
| HTTP      | Axios               | 1.x     |
| Backend   | Node.js + Express   | 20.x / 4.x |
| Database  | MongoDB + Mongoose  | 7.x / 8.x  |
| Server    | Nginx               | 1.27    |
| Container | Docker              | 24+     |
| Orchestration | Kubernetes      | 1.28+   |

---

## 👤 Author

**Atique** — Docker Hub: [atique123](https://hub.docker.com/u/atique123)
