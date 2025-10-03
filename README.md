
# 🚀 Node.js + Flask Performance Benchmarking App

This repository contains two microservices:

* **Node.js App** (Express + Prometheus client)
* **Flask App** (Flask + Prometheus exporter)

Both applications expose **CPU, memory, and I/O intensive test endpoints** and **Prometheus metrics**.
They are intended for performance benchmarking and monitoring with **Prometheus & Grafana**.

---

## 📦 Installation

### 1. Install Dependencies

#### Node.js App

```bash
cd node
npm install
```

Run locally:

```bash
node server.js
```

#### Flask App

```bash
cd flask
pip install -r requirements.txt
```

Run locally:

```bash
python app.py
```

---

## 🐳 Dockerization

Both apps include a **Dockerfile**.

### Build Images

```bash
# From root of repo
docker build -t node-bench ./node-app
docker build -t flask-bench ./flask-app
```

### Run Containers

```bash
docker run -d -p 3000:3000 --name node-bench node-bench
docker run -d -p 4000:4000 --name flask-bench flask-bench
```

Now the apps are available at:

* **Node.js:** [http://localhost:3000](http://localhost:3000)
* **Flask:** [http://localhost:4000](http://localhost:4000)

---

## 📊 Prometheus & Grafana Setup

### Prometheus

Run Prometheus in Docker:

```bash
docker run -d \
  -p 9090:9090 \
  -v ./prometheus.yml:/etc/prometheus/prometheus.yml \
  prom/prometheus
```

Access Prometheus at: **[http://localhost:9090](http://localhost:9090)**

### Grafana

Run Grafana in Docker:

```bash
docker run -d -p 3001:3000 grafana/grafana
```

* Open Grafana at **[http://localhost:3001](http://localhost:3001)**
* Add Prometheus as a data source (`http://prometheus:9090`)
* Import dashboards for monitoring CPU/memory/I/O metrics

---

## ⚡ What the Application Does

Both apps expose **benchmark endpoints** simulating CPU, memory, and I/O workloads:

### CPU Tests

* `/cpu-prime-test` → Prime number calculation
* `/cpu-fibonacci-test` → Recursive Fibonacci
* `/cpu-hash-test` → SHA256 hashing
* `/cpu-sort-test` → Sort 1M numbers
* `/cpu-string-concat-test` → String concatenation
* `/cpu-matrix-multiplication-test` → Matrix multiplication
* `/cpu-numpy-operations-test` → Mean, std, sum over 10M floats

### Memory Tests

* `/memory-million-integer` → Allocate 1M integers
* `/memory-large-list` → Allocate 10M floats
* `/memory-large-dict` → Dictionary with 100k keys
* `/json-memory` → Serialize JSON objects

### I/O Tests

* `/io-file-write-test` → Write 1M lines to a file
* `/io-file-read-test` → Read the generated file

### Monitoring

* `/metrics` → Prometheus metrics endpoint for each app

---

## ✅ Example Workflow

1. Start Node.js and Flask apps (via Docker or local).
2. Start Prometheus & Grafana.
3. Run the included test script to benchmark endpoints:

```bash
bash req.sh | tee log.txt
```

This will run all endpoints on both apps and save results in `log.txt`.

---

## 📈 Use Cases

* Compare Node.js vs Flask performance under identical workloads
* Test CPU, memory, and I/O performance in containerized environments
* Monitor system behavior with Prometheus & Grafana dashboards
* Benchmark different server configurations

---

Would you like me to also **add a `docker-compose.yml`** in the README so that you can spin up **Node, Flask, Prometheus, and Grafana all in one command**? That would make setup much easier.
