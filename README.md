# CrownFlip - Complete Setup Guide

A full-featured web-based gaming platform built with Node.js, Express, MySQL, and Socket.IO. This guide is written for **complete beginners** with zero coding experience. Every single step is explained.

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [What You'll Need (Prerequisites)](#2-what-youll-need-prerequisites)
3. [Understanding the Basics](#3-understanding-the-basics)
4. [Step 1 — Buy a Server (VPS)](#4-step-1--buy-a-server-vps)
5. [Step 2 — Buy a Domain Name](#5-step-2--buy-a-domain-name)
6. [Step 3 — Connect to Your Server](#6-step-3--connect-to-your-server)
7. [Step 4 — Install Required Software](#7-step-4--install-required-software)
8. [Step 5 — Set Up MySQL Database](#8-step-5--set-up-mysql-database)
9. [Step 6 — Upload the Project Files](#9-step-6--upload-the-project-files)
10. [Step 7 — Configure the .env File](#10-step-7--configure-the-env-file)
11. [Step 8 — Get All Your API Keys](#11-step-8--get-all-your-api-keys)
12. [Step 9 — Install Dependencies & Build](#12-step-9--install-dependencies--build)
13. [Step 10 — Set Up Nginx (Web Server)](#13-step-10--set-up-nginx-web-server)
14. [Step 11 — Get Free SSL Certificate (HTTPS)](#14-step-11--get-free-ssl-certificate-https)
15. [Step 12 — Start the Application](#15-step-12--start-the-application)
16. [Step 13 — Configure Steam Bots (Optional)](#16-step-13--configure-steam-bots-optional)
17. [Step 14 — Set Up Crypto Payments (Optional)](#17-step-14--set-up-crypto-payments-optional)
18. [Step 15 — Make Yourself an Admin](#18-step-15--make-yourself-an-admin)
19. [Troubleshooting Common Problems](#19-troubleshooting-common-problems)
20. [Maintenance & Management Commands](#20-maintenance--management-commands)
21. [Project File Structure Explained](#21-project-file-structure-explained)
22. [Settings.json Explained](#22-settingsjson-explained)
23. [Security Checklist](#23-security-checklist)
24. [Cost Breakdown](#24-cost-breakdown)

---

## 1. What Is This Project?

CrownFlip is a web-based gaming/entertainment platform that includes:

- **10 Games**: Roulette, Dice, Case Battle, Unboxing, Upgrader, Minesweeper, Tower, Plinko, Blackjack, Baccarat
- **User System**: Registration, login via Steam/Google/Discord, profiles, levels, XP
- **Payment System**: Crypto deposits/withdrawals (BTC, ETH, LTC, USDT, SOL, etc.) and Steam item trading (CS2, Dota 2, Rust, TF2)
- **Chat System**: Multi-language live chat with channels
- **Affiliate System**: Referral codes and commissions
- **Admin Panel**: Full dashboard with user management, game configuration, support tickets
- **Provably Fair**: Cryptographic verification that games are fair
- **Support System**: Ticket-based customer support

---

## 2. What You'll Need (Prerequisites)

Before you start, you need to get these things. I'll explain what each one is:

### Money
| Item | Cost | What It Is |
|------|------|------------|
| VPS Server | ~$20-30/month | A computer in a data center that runs your website 24/7 |
| Domain Name | ~$10-15/year | Your website address (e.g., `yoursite.com`) |

### Accounts (All Free)
| Account | Where to Sign Up | What It's For |
|---------|-----------------|---------------|
| Steam Developer | [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey) | Lets users log in with Steam + item trading |
| Google Cloud | [console.cloud.google.com](https://console.cloud.google.com) | Lets users log in with Google |
| Discord Developer | [discord.com/developers](https://discord.com/developers/applications) | Lets users log in with Discord |
| Google reCAPTCHA | [google.com/recaptcha](https://www.google.com/recaptcha/admin) | Stops bots from abusing your site |
| IPInfo | [ipinfo.io](https://ipinfo.io) | Identifies where users are connecting from |
| NOWPayments | [nowpayments.io](https://nowpayments.io) | Processes crypto payments (BTC, ETH, etc.) |
| BitSkins | [bitskins.com](https://bitskins.com) | Provides Steam item prices |
| Webshare | [webshare.io](https://webshare.io) | Proxy service for Steam bot connections |
| Email (Gmail) | [gmail.com](https://gmail.com) | Sends verification emails to users |

### Knowledge (You'll Learn As You Go)
- How to type commands into a terminal (this guide teaches you)
- Basic file editing (this guide teaches you)

---

## 3. Understanding the Basics

Before we start, here are some terms explained simply:

| Term | What It Means |
|------|--------------|
| **Server/VPS** | A computer that is always turned on and connected to the internet. Your website lives on it. |
| **Terminal/SSH** | A text-based way to control a computer. You type commands instead of clicking buttons. |
| **Domain** | The name people type in their browser to visit your site (like `google.com`). |
| **DNS** | The system that connects your domain name to your server's IP address. Like a phone book for the internet. |
| **IP Address** | A number that identifies your server on the internet (like `123.45.67.89`). |
| **SSL/HTTPS** | Encryption that makes your site secure. Shows the padlock icon in the browser. |
| **Node.js** | The programming language/platform this website is built with. |
| **MySQL** | The database — where all user accounts, bets, history, etc. are stored. |
| **npm** | A tool that downloads code libraries (packages) that this project needs. |
| **Nginx** | Software that directs internet traffic to your website. |
| **PM2** | Software that keeps your website running 24/7 and restarts it if it crashes. |
| **.env file** | A configuration file where you put all your passwords and API keys. |
| **API Key** | A secret password that lets your site communicate with other services (Steam, Google, etc.). |

---

## 4. Step 1 — Buy a Server (VPS)

A VPS is a virtual computer in a data center. Your website will run on it.

### Recommended Providers (pick ONE):

| Provider | Website | Starting Price | Recommendation |
|----------|---------|---------------|----------------|
| **Hetzner** | [hetzner.com](https://www.hetzner.com/cloud) | ~€4.50/month | Best value for Europeans |
| **DigitalOcean** | [digitalocean.com](https://www.digitalocean.com) | $24/month | Easiest for beginners |
| **Vultr** | [vultr.com](https://www.vultr.com) | $24/month | Good worldwide coverage |
| **Contabo** | [contabo.com](https://contabo.com) | ~€5/month | Cheapest option |

### What to Choose When Signing Up:

1. Go to one of the provider websites above
2. Create an account and add a payment method
3. Create a new server/droplet with these settings:
   - **Operating System**: `Ubuntu 22.04 LTS` or `Ubuntu 24.04 LTS`
   - **Plan/Size**: At least **2 CPU cores** and **4 GB RAM** (for production, 4 CPU / 8 GB RAM is better)
   - **Location**: Choose the closest to where most of your users will be
   - **Authentication**: Choose **SSH Key** if you understand it, otherwise **Password** (write it down!)

4. After creation, you'll get an **IP address** (like `123.45.67.89`). Write this down — you'll need it.

---

## 5. Step 2 — Buy a Domain Name

A domain name is your website's address (like `crownflip.com`).

### Where to Buy:

| Provider | Website | Price |
|----------|---------|-------|
| **Namecheap** | [namecheap.com](https://www.namecheap.com) | ~$9-12/year |
| **Cloudflare** | [cloudflare.com](https://www.cloudflare.com/products/registrar/) | ~$9-10/year (at cost) |
| **Google Domains** | [domains.google](https://domains.google) | ~$12/year |

### After Buying — Point Domain to Server:

This is called "setting DNS records." It tells the internet that your domain points to your server.

1. Log into your domain provider's dashboard
2. Find **DNS Settings** or **DNS Management**
3. Add TWO records:

   | Type | Name | Value | TTL |
   |------|------|-------|-----|
   | A | `@` | `YOUR_SERVER_IP` (e.g., `123.45.67.89`) | 3600 |
   | A | `www` | `YOUR_SERVER_IP` (e.g., `123.45.67.89`) | 3600 |

4. Save. It can take **5 minutes to 48 hours** for DNS to update worldwide (usually 5-30 minutes).

### How to Check If DNS Is Working:

Open a terminal/command prompt on your own computer and type:
```
ping yourdomain.com
```
If it shows your server's IP address, DNS is working!

---

## 6. Step 3 — Connect to Your Server

Now you need to remotely control your server by typing commands.

### On Windows:
1. Press the **Windows key**, type `Terminal` or `PowerShell`, and open it
2. Type this command (replace with your actual IP):
   ```
   ssh root@YOUR_SERVER_IP
   ```
3. Type `yes` when asked about fingerprint
4. Enter the password your VPS provider gave you

### On Mac:
1. Open **Terminal** (press Cmd+Space, type "Terminal")
2. Type:
   ```
   ssh root@YOUR_SERVER_IP
   ```
3. Type `yes` when asked, then enter your password

### On Linux:
1. Open your terminal application
2. Type:
   ```
   ssh root@YOUR_SERVER_IP
   ```

### What Success Looks Like:
You should see something like:
```
root@your-server:~#
```
This means you're now controlling your server! Every command from this point forward is typed here.

> **Tip:** If you get disconnected, just run the `ssh` command again to reconnect.

---

## 7. Step 4 — Install Required Software

Copy and paste these commands **one at a time** into your terminal. Wait for each one to finish before running the next.

### 4a. Update the System
```bash
sudo apt update && sudo apt upgrade -y
```
*What this does: Downloads the latest security updates for your server. Takes 1-3 minutes.*

### 4b. Install Node.js 20
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```
*What this does: Installs Node.js, the platform our website runs on.*

Verify it worked:
```bash
node -v
npm -v
```
You should see version numbers like `v20.x.x` and `10.x.x`.

### 4c. Install MySQL Database Server
```bash
sudo apt install -y mysql-server
```
*What this does: Installs the database where all user data, bets, and history will be stored.*

Start MySQL and make it run on boot:
```bash
sudo systemctl start mysql
sudo systemctl enable mysql
```

### 4d. Install Git
```bash
sudo apt install -y git
```
*What this does: Installs a tool for downloading and managing code.*

### 4e. Install Build Tools
```bash
sudo apt install -y build-essential
```
*What this does: Installs compilers needed by some Node.js packages.*

### 4f. Install Nginx
```bash
sudo apt install -y nginx
```
*What this does: Installs a web server that will direct traffic to your site and handle SSL/HTTPS.*

### 4g. Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
```
*What this does: Installs PM2, which keeps your site running 24/7 and auto-restarts it if it crashes.*

### 4h. Install Certbot (for SSL)
```bash
sudo apt install -y certbot python3-certbot-nginx
```
*What this does: Installs a tool that gets free SSL certificates so your site has HTTPS (the padlock icon).*

### 4i. Set Up Firewall
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```
*What this does: Blocks all internet traffic to your server except for web traffic (ports 80/443) and SSH (port 22). Type `y` when asked.*

---

## 8. Step 5 — Set Up MySQL Database

### 5a. Secure MySQL
```bash
sudo mysql_secure_installation
```
You'll be asked several questions. Here's what to answer:
- **VALIDATE PASSWORD component**: Press `y`, then select `2` for STRONG
- **New root password**: Type a STRONG password and write it down somewhere safe
- **Remove anonymous users**: `y`
- **Disallow root login remotely**: `y`
- **Remove test database**: `y`
- **Reload privilege tables**: `y`

### 5b. Create the Database and User
```bash
sudo mysql
```
This opens the MySQL command line. You'll see `mysql>`. Now type these commands **one line at a time**:

```sql
CREATE DATABASE crownflip;
CREATE USER 'crownflip'@'localhost' IDENTIFIED BY 'YOUR_STRONG_DB_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON crownflip.* TO 'crownflip'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

> **IMPORTANT:** Replace `YOUR_STRONG_DB_PASSWORD_HERE` with a real strong password. Use letters, numbers, and symbols. **Write this password down** — you'll need it for the `.env` file later.

**Example of a good password:** `Kj8#mP2$xQ9vL4nR`

---

## 9. Step 6 — Upload the Project Files

### Option A: If You Have the ZIP File (Recommended)

On **your own computer** (not the server), open a new terminal window and run:
```bash
scp crownflip-clean-deploy.zip root@YOUR_SERVER_IP:/root/
```
Enter your server password when asked. Then on **your server**:
```bash
sudo apt install -y unzip
mkdir -p /var/www/crownflip
cd /root
unzip crownflip-clean-deploy.zip -d /var/www/crownflip
cd /var/www/crownflip
```

### Option B: If the Code Is on GitHub
```bash
cd /var/www
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git crownflip
cd /var/www/crownflip
```

### Verify Files Uploaded Correctly
```bash
ls /var/www/crownflip
```
You should see files like: `app.js`, `package.json`, `config/`, `routes/`, `views/`, `sql/`, etc.

---

## 10. Step 7 — Configure the .env File

The `.env` file contains ALL your secret credentials. This is the most important configuration step.

### 10a. Create the .env File
```bash
cd /var/www/crownflip
cp .env.example .env
nano .env
```

The `nano` command opens a simple text editor. You can move around with arrow keys.

### 10b. Fill In Every Value

Here is every setting explained. Replace the placeholder values with your real ones:

```env
# ==============================================
# APP SETTINGS
# ==============================================

# Your website name (shown in the browser tab and headers)
APP_NAME=CrownFlip

# Short abbreviation for your site
APP_ABBREVIATION=CF

# Your full website URL - MUST start with https:// for production
APP_URL=https://yourdomain.com

# The port your app runs on internally (Nginx handles the public port)
APP_PORT=3000

# Set to false - Nginx handles SSL for us
APP_SECURE=false

# Set to production when going live
APP_ENV=production

# ==============================================
# SSL (Leave these as-is, Nginx handles SSL)
# ==============================================
SSL_CRT_FILE=./ssl/server.crt
SSL_KEY_FILE=./ssl/server.key

# ==============================================
# SOCIAL MEDIA LINKS
# ==============================================
STEAM_GROUP_URL=https://steamcommunity.com/groups/yourgroup
TWITTER_PAGE_URL=https://x.com/yourpage

# ==============================================
# DATABASE (use the credentials from Step 5)
# ==============================================
DB_DATABASE=crownflip
DB_HOST=localhost
DB_USERNAME=crownflip
DB_PASSWORD=YOUR_STRONG_DB_PASSWORD_HERE

# ==============================================
# IPINFO (see Step 8 for how to get this)
# ==============================================
IPINFO_API_TOKEN=your_ipinfo_token

# ==============================================
# SESSION SECRET (random string for security)
# ==============================================
SESSION_SECRET=GENERATE_A_RANDOM_64_CHARACTER_STRING

# ==============================================
# GOOGLE OAUTH (see Step 8 for how to get these)
# ==============================================
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/auth/google/callback

# ==============================================
# DISCORD OAUTH (see Step 8 for how to get these)
# ==============================================
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_CALLBACK_URL=https://yourdomain.com/auth/discord/callback

# ==============================================
# STEAM (see Step 8 for how to get this)
# ==============================================
STEAM_API_KEY=your_steam_api_key
STEAM_CALLBACK_URL=https://yourdomain.com/auth/steam/callback

# ==============================================
# EMAIL (see Step 8 for how to set up Gmail)
# ==============================================
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_SECURE=true
MAIL_EMAIL=your_email@gmail.com
MAIL_PASSWORD=your_gmail_app_password

# ==============================================
# RECAPTCHA (see Step 8 for how to get these)
# ==============================================
RECAPTCHA_PRIVATE_KEY=your_recaptcha_secret_key
RECAPTCHA_PUBLIC_KEY=your_recaptcha_site_key

# ==============================================
# BITSKINS (see Step 8)
# ==============================================
BITSKINS_APIKEY=your_bitskins_api_key

# ==============================================
# WEBSHARE PROXY (see Step 8)
# ==============================================
WEBSHARE_APIKEY=your_webshare_api_key

# ==============================================
# NOWPAYMENTS - CRYPTO PAYMENTS (see Step 14)
# ==============================================
NOWPAYMENTS_API_KEY=your_nowpayments_api_key
NOWPAYMENTS_PUBLIC_KEY=your_nowpayments_public_key
NOWPAYMENTS_EMAIL=your_nowpayments_email
NOWPAYMENTS_PASSWORD=your_nowpayments_password
NOWPAYMENTS_IPN_SECRET_KEY=your_nowpayments_ipn_secret
NOWPAYMENTS_TWOFA_SECRET_KEY=your_nowpayments_twofa_secret
NOWPAYMENTS_CALLBACK_URL=https://yourdomain.com/nowpayments/callback

# ==============================================
# STEAM BOTS (see Step 13)
# ==============================================
STEAMBOT1_NAME=MyBot
STEAMBOT1_STEAMID=76561198000000000
STEAMBOT1_USERNAME=your_bot_username
STEAMBOT1_PASSWORD=your_bot_password
STEAMBOT1_IDENTITY_SECRET=your_identity_secret
STEAMBOT1_SHARED_SECRET=your_shared_secret
```

### 10c. Save and Exit Nano
1. Press `Ctrl + X`
2. Press `Y` (to confirm saving)
3. Press `Enter` (to confirm the filename)

### 10d. Generate a Session Secret
Run this command to generate a random session secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy the output and paste it as the value for `SESSION_SECRET` in your `.env` file.

---

## 11. Step 8 — Get All Your API Keys

### 8a. Steam API Key
1. Go to [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey)
2. Log in with your Steam account
3. Enter your domain name (e.g., `yourdomain.com`)
4. Click **Register**
5. Copy the key → put it in `STEAM_API_KEY`

### 8b. Google OAuth Credentials
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click **Select a Project** → **New Project** → name it anything → **Create**
3. In the left menu, go to **APIs & Services** → **OAuth consent screen**
4. Choose **External** → **Create**
5. Fill in the app name, your email, and developer email → **Save and Continue** through all steps
6. Go to **APIs & Services** → **Credentials**
7. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
8. Application type: **Web application**
9. Under **Authorized redirect URIs**, click **+ ADD URI** and enter:
   ```
   https://yourdomain.com/auth/google/callback
   ```
10. Click **Create**
11. Copy **Client ID** → paste into `GOOGLE_CLIENT_ID`
12. Copy **Client Secret** → paste into `GOOGLE_CLIENT_SECRET`

### 8c. Discord OAuth Credentials
1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → name it → **Create**
3. Click **OAuth2** in the left menu
4. Copy **CLIENT ID** → paste into `DISCORD_CLIENT_ID`
5. Click **Reset Secret** → Copy it → paste into `DISCORD_CLIENT_SECRET`
6. Under **Redirects**, click **Add Redirect** and enter:
   ```
   https://yourdomain.com/auth/discord/callback
   ```
7. Click **Save Changes**

### 8d. Google reCAPTCHA
1. Go to [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin)
2. Click the **+** (create) button
3. Label: anything (e.g., "My Site")
4. reCAPTCHA type: choose **reCAPTCHA v2** → **"I'm not a robot" Checkbox**
5. Domains: enter `yourdomain.com` (without https://)
6. Accept terms → **Submit**
7. Copy **Site Key** → paste into `RECAPTCHA_PUBLIC_KEY`
8. Copy **Secret Key** → paste into `RECAPTCHA_PRIVATE_KEY`

### 8e. IPInfo
1. Go to [ipinfo.io/signup](https://ipinfo.io/signup)
2. Create a free account
3. On your dashboard, copy the **Access Token**
4. Paste into `IPINFO_API_TOKEN`

### 8f. Gmail App Password (for sending emails)
1. Go to your Google Account → [myaccount.google.com/security](https://myaccount.google.com/security)
2. Enable **2-Step Verification** if not already enabled
3. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
4. Select **Mail** and **Other (Custom name)** → type "CrownFlip" → **Generate**
5. Copy the 16-character password (ignore the spaces)
6. Paste into `MAIL_PASSWORD`
7. Put your Gmail address in `MAIL_EMAIL`

### 8g. BitSkins API Key
1. Go to [bitskins.com](https://bitskins.com)
2. Create an account
3. Go to Settings → API → generate an API key
4. Paste into `BITSKINS_APIKEY`

### 8h. Webshare API Key
1. Go to [webshare.io](https://webshare.io)
2. Create an account (free tier available)
3. Go to Dashboard → API → copy your API key
4. Paste into `WEBSHARE_APIKEY`

---

## 12. Step 9 — Install Dependencies & Build

Now we install all the code packages and build the website assets.

```bash
cd /var/www/crownflip
```

### 9a. Install Node.js Packages
```bash
npm install
```
*What this does: Downloads all ~50+ code libraries the project needs. Takes 2-5 minutes. You'll see a progress bar. Warnings are normal — errors are not.*

### 9b. Set Up Database Tables
```bash
npm run database
```
*What this does: Reads all the `.sql` files in the `sql/` folder and creates the database tables. You should see green `[database]` messages for each table being created. The database script will automatically:*
- *Create the `crownflip` database if it doesn't exist*
- *Create all ~86 tables (users, bets, games, transactions, etc.)*
- *All tables start completely empty — no old accounts or bets*

### 9c. Build Components
```bash
npm run components
```
*What this does: Compiles the EJS view components into JavaScript files used by the frontend.*

### 9d. Build CSS and JavaScript Assets
```bash
npm run gulp
```
*What this does: Combines and minifies (compresses) all CSS and JavaScript files so the site loads faster. Creates `public/js/components.js` and `public/css/globals.css`.*

### 9e. Test That Everything Works
```bash
node app.js
```
You should see:
```
[SERVER] Server running on port 3000
```
If you see this, it's working! Press `Ctrl + C` to stop it (we'll set it up properly with PM2 later).

If you see errors, check the [Troubleshooting](#19-troubleshooting-common-problems) section.

---

## 13. Step 10 — Set Up Nginx (Web Server)

Nginx acts as a "reverse proxy" — it receives traffic on port 80/443 (the standard web ports) and forwards it to your Node.js app on port 3000.

### 10a. Create the Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/crownflip
```

Paste this entire block (replace `yourdomain.com` with your actual domain):

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    # Maximum upload size (for profile pictures, etc.)
    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeout settings for Socket.IO long-polling
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
    }
}
```

Save: `Ctrl + X` → `Y` → `Enter`

### 10b. Enable the Site
```bash
sudo ln -s /etc/nginx/sites-available/crownflip /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
```

### 10c. Test and Restart Nginx
```bash
sudo nginx -t
```
You should see: `nginx: configuration file /etc/nginx/nginx.conf test is successful`

```bash
sudo systemctl restart nginx
```

---

## 14. Step 11 — Get Free SSL Certificate (HTTPS)

> **Important:** Your domain must already be pointing to your server (from Step 2) before this will work.

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

When prompted:
1. Enter your email address
2. Agree to Terms of Service (`Y`)
3. Choose whether to share email with EFF (`Y` or `N`, your choice)
4. Select option `2` to **redirect HTTP to HTTPS** (recommended)

Certbot will automatically modify your Nginx config to support HTTPS.

### Set Up Auto-Renewal
```bash
sudo certbot renew --dry-run
```
This tests that auto-renewal works. Certbot automatically renews certificates every 60-90 days.

### After SSL — Update Your .env
Edit the `.env` file to make sure `APP_URL` starts with `https://`:
```bash
nano /var/www/crownflip/.env
```
Change:
```
APP_URL=https://yourdomain.com
```

---

## 15. Step 12 — Start the Application

### 12a. Start with PM2
```bash
cd /var/www/crownflip
pm2 start app.js --name crownflip
```

### 12b. Verify It's Running
```bash
pm2 status
```
You should see `crownflip` with status `online`.

### 12c. Make PM2 Start on Server Boot
```bash
pm2 startup
```
PM2 will print a command — **copy and paste that command** and run it. Then:
```bash
pm2 save
```

### 12d. Visit Your Website!
Open your browser and go to:
```
https://yourdomain.com
```

You should see your website! 🎉

---

## 16. Step 13 — Configure Steam Bots (Optional)

Steam bots are required for Steam item deposits/withdrawals. If you only want crypto payments, you can skip this.

### What You Need:
- A **separate Steam account** for each bot (NOT your personal account)
- The bot account must have **Steam Guard Mobile Authenticator** enabled
- The bot account needs at least **$5 spent on Steam** (to remove limited status)

### 13a. Get Bot Credentials
You need the `identity_secret` and `shared_secret` from your bot's Steam Guard. Use a tool like [Steam Desktop Authenticator (SDA)](https://github.com/Jessecar96/SteamDesktopAuthenticator) to extract these.

### 13b. Edit .env File
```bash
nano /var/www/crownflip/.env
```

Fill in the Steam bot section:
```env
STEAMBOT1_NAME=TradingBot1
STEAMBOT1_STEAMID=76561198XXXXXXXXX
STEAMBOT1_USERNAME=your_bot_steam_username
STEAMBOT1_PASSWORD=your_bot_steam_password
STEAMBOT1_IDENTITY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
STEAMBOT1_SHARED_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

### 13c. Activate the Bot
Edit `config/steambots.js` to set `active: true`:
```bash
nano /var/www/crownflip/config/steambots.js
```
Change `active: false` to `active: true`.

### 13d. Restart the App
```bash
pm2 restart crownflip
```

---

## 17. Step 14 — Set Up Crypto Payments (Optional)

This site uses **NOWPayments** for processing crypto deposits and withdrawals.

### 14a. Create a NOWPayments Account
1. Go to [nowpayments.io](https://nowpayments.io) and sign up
2. Complete verification (may require ID)

### 14b. Get API Credentials
1. Go to **Dashboard** → **Store Settings** → **API Keys**
2. Copy your **API Key** → paste into `NOWPAYMENTS_API_KEY`
3. Copy your **Public Key** → paste into `NOWPAYMENTS_PUBLIC_KEY`

### 14c. Set Up IPN (Payment Notifications)
1. Go to **Store Settings** → **IPN Settings**
2. Set IPN Callback URL to: `https://yourdomain.com/nowpayments/callback`
3. Copy the **IPN Secret Key** → paste into `NOWPAYMENTS_IPN_SECRET_KEY`

### 14d. Set Up 2FA for Withdrawals
1. Enable 2FA on your NOWPayments account
2. Save your 2FA secret key → paste into `NOWPAYMENTS_TWOFA_SECRET_KEY`

### 14e. Restart
```bash
pm2 restart crownflip
```

---

## 18. Step 15 — Make Yourself an Admin

After your website is running and you've created an account (logged in via Steam/Google/Discord):

### 15a. Find Your User ID
```bash
cd /var/www/crownflip
mysql -u crownflip -p crownflip -e "SELECT id, userid, username FROM users LIMIT 10;"
```
Enter your database password when prompted. Find your row and note the `userid` value.

### 15b. Add Your User ID to settings.json
```bash
nano /var/www/crownflip/settings.json
```

Find the `"admin"` array near the top and add your user ID:
```json
"allowed": {
    "admin": [
        "YOUR_USER_ID_HERE"
    ]
},
```

### 15c. Set Your Rank to Owner in the Database
```bash
mysql -u crownflip -p crownflip -e "UPDATE users SET rank = 100 WHERE userid = 'YOUR_USER_ID_HERE';"
```

### 15d. Restart to Apply Changes
```bash
pm2 restart crownflip
```

Now you'll have access to the admin panel at `https://yourdomain.com/admin`.

---

## 19. Troubleshooting Common Problems

### "npm install" fails with errors
```bash
# Try cleaning the cache and reinstalling
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### "Cannot connect to MySQL"
```bash
# Check if MySQL is running
sudo systemctl status mysql

# If it's not running, start it
sudo systemctl start mysql

# Test the connection manually
mysql -u crownflip -p crownflip
```

### Website shows "502 Bad Gateway"
This means Nginx can't reach your app. Check if the app is running:
```bash
pm2 status
pm2 logs crownflip --lines 50
```

### "EADDRINUSE" error (port already in use)
```bash
# Find and kill the process using port 3000
sudo lsof -i :3000
sudo kill -9 THE_PID_NUMBER
pm2 restart crownflip
```

### Site works on IP but not domain
- DNS hasn't propagated yet (wait up to 48 hours)
- Check DNS: `dig yourdomain.com` or `nslookup yourdomain.com`
- Make sure A records point to your server IP

### "ERR_SSL_PROTOCOL_ERROR"
- SSL certificate not set up. Run the Certbot command from Step 11
- Make sure `APP_SECURE=false` in `.env` (Nginx handles SSL, not the app)

### CSS/JS not loading (site looks broken)
```bash
cd /var/www/crownflip
npm run components
npm run gulp
pm2 restart crownflip
```

### "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR" or database errors
```bash
# Check MySQL is running
sudo systemctl status mysql

# Check your .env credentials are correct
cat /var/www/crownflip/.env | grep DB_

# Try connecting manually with those credentials
mysql -u crownflip -p crownflip
```

### How to view detailed error logs
```bash
# View app logs (last 100 lines)
pm2 logs crownflip --lines 100

# View log files
ls /var/www/crownflip/logs/
cat /var/www/crownflip/logs/*.log

# View Nginx error logs
sudo cat /var/log/nginx/error.log
```

---

## 20. Maintenance & Management Commands

### App Management (PM2)
| What You Want To Do | Command |
|---------------------|---------|
| View app status | `pm2 status` |
| View live logs | `pm2 logs crownflip` |
| View last 200 log lines | `pm2 logs crownflip --lines 200` |
| Restart the app | `pm2 restart crownflip` |
| Stop the app | `pm2 stop crownflip` |
| Start the app | `pm2 start crownflip` |
| Delete from PM2 | `pm2 delete crownflip` |
| Monitor CPU/RAM live | `pm2 monit` |

### Database Management
| What You Want To Do | Command |
|---------------------|---------|
| Open MySQL console | `mysql -u crownflip -p crownflip` |
| View all users | `mysql -u crownflip -p crownflip -e "SELECT * FROM users;"` |
| Backup database | `mysqldump -u crownflip -p crownflip > backup_$(date +%Y%m%d).sql` |
| Restore backup | `mysql -u crownflip -p crownflip < backup_20260101.sql` |
| Check table sizes | `mysql -u crownflip -p crownflip -e "SELECT TABLE_NAME, TABLE_ROWS FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA='crownflip';"` |

### Nginx Management
| What You Want To Do | Command |
|---------------------|---------|
| Restart Nginx | `sudo systemctl restart nginx` |
| Test Nginx config | `sudo nginx -t` |
| View Nginx errors | `sudo tail -f /var/log/nginx/error.log` |

### System Management
| What You Want To Do | Command |
|---------------------|---------|
| Update system | `sudo apt update && sudo apt upgrade -y` |
| Check disk space | `df -h` |
| Check memory usage | `free -h` |
| Check running processes | `htop` (install with `sudo apt install htop`) |
| Reboot server | `sudo reboot` |

### Updating the Website Code
```bash
cd /var/www/crownflip
# If using Git:
git pull

# Then rebuild:
npm install
npm run components
npm run gulp
pm2 restart crownflip
```

### Setting Up Automatic Database Backups
```bash
# Create a backup script
sudo nano /etc/cron.daily/backup-crownflip
```
Paste:
```bash
#!/bin/bash
mysqldump -u crownflip -pYOUR_DB_PASSWORD crownflip > /var/backups/crownflip_$(date +\%Y\%m\%d).sql
# Keep only last 30 days
find /var/backups/ -name "crownflip_*.sql" -mtime +30 -delete
```
Save and make executable:
```bash
sudo chmod +x /etc/cron.daily/backup-crownflip
sudo mkdir -p /var/backups
```

---

## 21. Project File Structure Explained

```
crownflip/
│
├── app.js                  # Main entry point — starts the server and Socket.IO
├── package.json            # Lists all dependencies and npm scripts
├── gulpfile.js             # Builds/minifies CSS and JavaScript files
├── settings.json           # Runtime settings (games, payments, admins)
├── cache.json              # Cached data (auto-generated)
├── nodemon.json            # Dev-mode auto-restart configuration
├── .env                    # YOUR SECRET CREDENTIALS (never share this!)
├── .env.example            # Template for the .env file
│
├── config/
│   ├── config.js           # Master configuration (reads .env + settings.json)
│   └── steambots.js        # Steam bot configuration
│
├── controllers/            # Handle HTTP requests for each page
│   ├── homeControllers.js  # Home page logic
│   ├── rouletteControllers.js
│   ├── adminControllers.js # Admin panel logic
│   └── ...                 # One file per page/feature
│
├── routes/                 # Define URL paths (which URL loads which controller)
│   ├── index.js            # Main route setup
│   ├── homeRoutes.js       # Routes for / (home)
│   ├── rouletteRoutes.js   # Routes for /roulette
│   └── ...                 # One file per feature
│
├── services/               # Business logic (the brain of each feature)
│   ├── chatService.js      # Chat system logic
│   ├── fairService.js      # Provably fair verification
│   ├── adminService.js     # Admin panel operations
│   ├── games/              # Game logic
│   │   ├── rouletteService.js
│   │   ├── diceService.js
│   │   ├── blackjackService.js
│   │   └── ...
│   └── trading/            # Payment/trading logic
│       ├── steamService.js
│       ├── cryptoService.js
│       └── botsService.js
│
├── middleware/              # Code that runs before every request
│   ├── auth.js             # Check if user is logged in
│   ├── banip.js            # Block banned IP addresses
│   ├── maintenance.js      # Show maintenance page if enabled
│   └── ...
│
├── lib/                    # Core libraries
│   ├── app.js              # Express app setup
│   ├── database.js         # MySQL connection pool
│   ├── socket.js           # Socket.IO (real-time communication)
│   ├── logger.js           # Logging system
│   └── ...
│
├── views/                  # HTML templates (EJS format)
│   ├── home.ejs            # Home page
│   ├── roulette.ejs        # Roulette game page
│   ├── layouts/            # Page layouts (header, footer)
│   ├── partials/           # Reusable page parts
│   ├── components/         # Dynamic components
│   └── admin/              # Admin panel pages
│
├── assets/                 # Source CSS and JavaScript (before build)
│   ├── css/
│   └── js/
│
├── public/                 # Files served to the browser
│   ├── css/globals.css     # Combined CSS (built by gulp)
│   ├── js/components.js    # Combined JS (built by gulp)
│   ├── img/                # Images
│   ├── fonts/              # Font files
│   └── audio/              # Sound effects
│
├── scripts/                # Setup/build scripts
│   ├── database.js         # Creates database tables from sql/ files
│   └── components.js       # Compiles EJS components to JS
│
├── sql/                    # Database table definitions (86 .sql files)
│   ├── users.sql
│   ├── roulette_bets.sql
│   └── ...                 # One file per database table
│
├── utils/                  # Helper/utility functions
│
├── ssl/                    # SSL certificate files (if not using Nginx)
│
└── logs/                   # Application log files
```

---

## 22. Settings.json Explained

The `settings.json` file controls live site behavior. You can edit it to enable/disable features.

### Admin Access
```json
"allowed": {
    "admin": [
        "your-user-id-here"  ← Add user IDs that can access admin panel
    ]
}
```

### Login Methods
```json
"server": {
    "binds": {
        "steam": true,       ← Enable/disable Steam login
        "google": true,      ← Enable/disable Google login
        "discord": true,     ← Enable/disable Discord login
        "facebook": false    ← Not implemented
    }
}
```

### Games
```json
"games": {
    "status": true,          ← Master switch for all games
    "games": {
        "original": {
            "roulette": {
                "enable": true,      ← Enable/disable this game
                "name": "Roulette",
                "description": "Spin the wheel"
            }
            // ... same for each game
        }
    }
}
```

### Payment Methods
```json
"payments": {
    "status": true,           ← Master switch for all payments
    "methods": {
        "steam": {
            "cs2": {
                "enable": {
                    "deposit": true,  ← Allow CS2 deposits
                    "withdraw": true  ← Allow CS2 withdrawals
                }
            }
        },
        "crypto": {
            "btc": {
                "enable": {
                    "deposit": true,  ← Allow Bitcoin deposits
                    "withdraw": true  ← Allow Bitcoin withdrawals
                }
            }
            // ... same for each cryptocurrency
        }
    }
}
```

After editing `settings.json`, restart the app:
```bash
pm2 restart crownflip
```

---

## 23. Security Checklist

Before going live, make sure you've done ALL of these:

- [ ] **Strong passwords** everywhere (database, .env, server root password)
- [ ] **Firewall enabled** (`sudo ufw status` should show `active`)
- [ ] **SSL/HTTPS working** (padlock in browser)
- [ ] **`.env` file is NOT public** (`chmod 600 /var/www/crownflip/.env`)
- [ ] **Remove old admin IDs** from `settings.json` — only keep YOUR user ID
- [ ] **Change `SESSION_SECRET`** to a unique random string
- [ ] **Set `APP_ENV=production`** in `.env`
- [ ] **Automatic updates** — run `sudo apt update && sudo apt upgrade` weekly
- [ ] **Database backups** configured (see Maintenance section)
- [ ] **Don't share** your `.env` file, SSH password, or database password with anyone
- [ ] **reCAPTCHA enabled** to prevent bot abuse

### Extra Security (Recommended)
```bash
# Protect the .env file
chmod 600 /var/www/crownflip/.env

# Create a non-root user to run the app
sudo adduser crownflip --disabled-password
sudo chown -R crownflip:crownflip /var/www/crownflip

# Set up fail2ban to block brute-force attacks
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## 24. Cost Breakdown

### Monthly Costs
| Item | Cost |
|------|------|
| VPS Server (4GB RAM) | $20-30/month |
| Domain Name | ~$1/month ($10-15/year) |
| NOWPayments (crypto) | Transaction fees only |
| **Total** | **~$21-31/month** |

### Free Services Used
| Service | Notes |
|---------|-------|
| SSL Certificate (Certbot) | Free forever, auto-renews |
| Steam API | Free |
| Google OAuth | Free |
| Discord OAuth | Free |
| reCAPTCHA | Free |
| IPInfo | Free tier (50k req/month) |
| Webshare | Free tier available |

---

## Quick Reference Card

```
# Connect to server
ssh root@YOUR_SERVER_IP

# Go to project folder
cd /var/www/crownflip

# View app status
pm2 status

# View real-time logs
pm2 logs crownflip

# Restart after changes
pm2 restart crownflip

# Edit configuration
nano .env                    # API keys and passwords
nano settings.json           # Games, payments, admins

# Rebuild after code changes
npm run components && npm run gulp && pm2 restart crownflip

# Backup database
mysqldump -u crownflip -p crownflip > backup.sql
```

---

*This README was generated for the CrownFlip project. Keep this file for reference.*
