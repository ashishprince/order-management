# Smart Order Management App

A production-ready Order Management Web Application built with Node.js, Express, PostgreSQL, and EJS. Features strict relational constraints, transaction-based order creation, rich analytics, soft deletions, and an enterprise audit logging system.

## 🧱 Tech Stack
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (with Sequelize ORM)
- **Frontend Template:** EJS
- **Styling:** Custom sleek "Admin Panel" CSS
- **Containerization:** Docker & Docker Compose

## 🚀 Features
- **Dashboard Analytics:** Calculates total products, orders, revenue, groups revenue by month, and identifies top-selling products using advanced SQL aggregations.
- **Strict DB Constraints:** Utilizes PostgreSQL `CHECK`, `UNIQUE`, and `ON DELETE RESTRICT` constraints to guarantee data integrity. Database indexing is applied for blazing-fast lookups.
- **Transactional Orders:** Securely checks inventory stock and creates orders atomically using Database Transactions.
- **Enterprise Audit Logging:** Automatically logs important entity creations, deletions, and status updates into an isolated System Audit table.
- **Soft Deletion & Pagination:** Orders can be tagged as "deleted" without breaking relational references, and large datasets are paginated server-side using SQL Limit and Offset.

## 📂 Folder Structure
\`\`\`text
order-management/
│
├── src/
│   ├── models/           # Sequelize Models (Product, Order, AuditLog, db.js)
│   ├── routes/           # Express Routers (dashboard, product, order, audit)
│   ├── views/            # EJS Templates (layout, dashboard, orders, etc.)
│   └── public/           # Static files (style.css)
│
├── Dockerfile            # Instructions for Node.js container image
├── docker-compose.yml    # Multi-container orchestration (App + Postgres DB)
├── server.js             # Main server entry point
├── package.json          # Dependency list and scripts
├── .env.example          # Environment variable template
└── .gitignore            # Git ignore rules
\`\`\`

## 🧠 Architecture Diagram
\`\`\`text
+-------------------+           +-------------------+
|      Browser      |   HTTP    |   Node.js App     |
|  (EJS / CSS UI)   +---------->|   (Express.js)    |
+-------------------+           +---------+---------+
                                          |
                        Sequelize ORM & DB Transactions
                                          |
                                          v
                                +-------------------+
                                |    PostgreSQL     |
                                |    (Container)    |
                                |                   |
                                |  - Products       |
                                |  - Orders         |
                                |  - Audit Logs     |
                                +-------------------+
\`\`\`

## 🐳 How to Run Locally using Docker
The easiest way to run the application is through Docker. It automatically sets up the Node server and securely connects it to a PostgreSQL DB container with a persistent volume.

1. Ensure [Docker Desktop](https://www.docker.com/products/docker-desktop) is installed and running.
2. Clone this repository:
   \`\`\`bash
   git clone https://github.com/ashishprince/order-management.git
   cd order-management
   \`\`\`
3. Startup the application:
   \`\`\`bash
   docker compose up -d --build
   \`\`\`
4. Open your browser and go to `http://localhost:3000`.

## ☁️ How to Deploy on AWS EC2
1. Launch an Ubuntu EC2 instance on AWS and SSH into it.
2. Install Docker and Docker Compose on the server.
   \`\`\`bash
   sudo apt update
   sudo apt install docker.io docker-compose -y
   sudo usermod -aG docker ubuntu
   \`\`\`
3. Clone the repository onto the server.
   \`\`\`bash
   git clone https://github.com/ashishprince/order-management.git
   cd order-management
   \`\`\`
4. Set up the production environment variables:
   \`\`\`bash
   cp .env.example .env
   # Edit the .env file with nano to set strong credentials if needed
   # nano .env
   \`\`\`
5. Start the production containers:
   \`\`\`bash
   docker-compose up -d --build
   \`\`\`
6. Allow inbound traffic on port `3000` via your EC2 Security Group settings. You can now access your app at `http://<EC2_PUBLIC_IP>:3000`. 
*(Optional: Install NGINX to reverse-proxy port 80 to 3000 for standard web traffic.)*

## 🔒 Security Best Practices
- **Do not commit `.env`:** Always use the `.gitignore` to prevent secret leakage. Use `.env.example` to document required parameters safely.
- **Use Environment Variables:** Hardcoding database credentials in code is dangerous. They are loaded dynamically via `process.env.DATABASE_URL`.
- **Commit Mementos Structure:** Professional repos use structured commits. e.g.
  - `feat: implement transactional order creation`
  - `fix: resolve stock deduction bug`
  - `docs: update README with deployment steps`
