# Deploy Docker Applications to AWS EC2 in 15 Minutes

A production-ready containerized web application designed for fast, reliable deployment on AWS EC2 instances. This repository provides a complete demonstration project featuring an Express.js backend, host system metrics API, health checking endpoints, and a modern web dashboard.

---

## Application Features

- Real-Time Telemetry: Live monitoring of host memory utilization, CPU core counts, platform architecture, and process uptime.
- Health Check Endpoint: Standard `/api/health` path for Docker health checks and AWS Application Load Balancers.
- Containerized Setup: Fully isolated execution environment built on `node:20-alpine`.
- Automated Orchestration: Pre-configured `docker-compose.yml` for single-command startup and automatic restart handling.

---

## Repository Structure

```
.
├── Dockerfile            # Container build instructions using node:20-alpine
├── docker-compose.yml    # Orchestration file mapping host port 80 to container port 3000
├── package.json          # Node.js dependencies and script definitions
├── server.js             # Express application server and REST endpoints
├── public/
│   ├── index.html        # Modern dashboard frontend interface
│   ├── style.css         # Visual design system and styling
│   └── app.js            # Client-side polling and API tester logic
└── README.md             # Project documentation and deployment guide
```

---

## Step-by-Step AWS EC2 Deployment Guide

Follow this guide to deploy this containerized application to an AWS EC2 instance in 15 minutes or less.

### Prerequisites

- An active AWS Account.
- SSH client on your local machine (Terminal, PowerShell, or Git Bash).
- EC2 SSH Key Pair (.pem file).

---

### Step 1: Launch an EC2 Instance

1. Log into the AWS Management Console and navigate to **EC2**.
2. Click **Launch Instance**.
3. Name your instance: `docker-demo-node`.
4. Choose an **Application and OS Image (AMI)**:
   - Option A: **Ubuntu 24.04 LTS** (Recommended)
   - Option B: **Amazon Linux 2023**
5. Select **Instance Type**: `t2.micro` or `t3.micro` (Free Tier eligible).
6. Select your **Key pair** to enable SSH access.

---

### Step 2: Configure Security Group Inbound Rules

Before launching, configure your Security Group inbound rules to allow web traffic:

| Type | Protocol | Port Range | Source | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| SSH | TCP | 22 | My IP (or 0.0.0.0/0) | Remote shell access |
| HTTP | TCP | 80 | 0.0.0.0/0 | Public web traffic |
| HTTPS | TCP | 443 | 0.0.0.0/0 | Secure web traffic |

Click **Launch Instance**.

---

### Step 3: Connect to your EC2 Instance via SSH

Locate your Instance Public IPv4 Address from the EC2 console and connect via terminal:

```bash
# Set appropriate permissions for your private key
chmod 400 your-key.pem

# SSH into your EC2 instance (Replace IP address and key path)
ssh -i "your-key.pem" ubuntu@YOUR_EC2_PUBLIC_IP
```

*Note: For Amazon Linux, use `ec2-user@YOUR_EC2_PUBLIC_IP`.*

---

### Step 4: Install Docker and Docker Compose on EC2

#### For Ubuntu 24.04 LTS:

```bash
# Update package index and install prerequisites
sudo apt-get update && sudo apt-get install -y ca-certificates curl gnupg

# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Add Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker engine and Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Enable Docker service and add user to docker group
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```

#### For Amazon Linux 2023:

```bash
# Install Docker package
sudo dnf update -y
sudo dnf install -y docker

# Start and enable Docker
sudo systemctl enable --now docker
sudo usermod -aG docker $USER

# Install Docker Compose plugin
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

*Important: Run `exit` and reconnect via SSH to refresh group permissions so you can run `docker` commands without `sudo`.*

---

### Step 5: Clone or Copy Application Files to EC2

Clone your repository to the EC2 server:

```bash
git clone https://github.com/YOUR_USERNAME/deploy-to-ec2.git
cd deploy-to-ec2
```

*Alternatively, copy files directly using SCP:*
```bash
scp -i "your-key.pem" -r ./deploy-to-ec2 ubuntu@YOUR_EC2_PUBLIC_IP:~/
```

---

### Step 6: Build and Launch Container with Docker Compose

Run the following command inside the project directory:

```bash
# Build image and start container in detached mode
docker compose up -d --build
```

Verify that the container is active and listening on port 80:

```bash
docker compose ps
```

Expected Output:
```
NAME               IMAGE                   COMMAND                  SERVICE   CREATED         STATUS                   PORTS
cloud_pulse_app    deploy-to-ec2-web      "docker-entrypoint.s…"   web       5 seconds ago   Up 4 seconds (healthy)   0.0.0.0:80->3000/tcp
```

---

### Step 7: Verify Live Access

1. Copy your EC2 **Public IPv4 Address** or **Public IPv4 DNS** from the AWS Management Console.
2. Open a browser and navigate to:
   ```
   http://YOUR_EC2_PUBLIC_IP
   ```
3. You will see the live Cloud Pulse dashboard displaying real-time host metrics.

Test API Endpoints directly:
- `http://YOUR_EC2_PUBLIC_IP/api/health`
- `http://YOUR_EC2_PUBLIC_IP/api/status`

---

## Essential Docker Management Commands

```bash
# View real-time container logs
docker compose logs -f

# Check container health and status
docker compose ps

# Stop and remove running containers
docker compose down

# Rebuild container after making code updates
docker compose up -d --build

# Remove unused Docker images and build caches
docker system prune -f
```

---

## Local Development Setup

To run the application locally without EC2:

1. Install Node.js 20 or higher.
2. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

---

## License

This project is released under the MIT License.
