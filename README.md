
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

### 📊 Benchmark Results

The following table shows benchmark results comparing **Flask** and **Node.js** implementations under identical workloads (time measured in **milliseconds**):

| **Endpoint**              | **Flask Response**                                | **Flask Time (ms)** | **Node Response**                                  | **Node Time (ms)** | **Faster**                                                         |
| ------------------------- | ------------------------------------------------- | ------------------- | -------------------------------------------------- | ------------------ | ------------------------------------------------------------------ |
| `/cpu-prime-test`         | Calculated 9592 primes up to 100000               | 281                 | Calculated 9592 primes up to 100000                | 32                 | ✅ Node                                                             |
| `/cpu-fibonacci-test`     | fib(30) = 832040, took 0.1301s                    | 139                 | fib(30) = 832040, took 0.0175s                     | 29                 | ✅ Node                                                             |
| `/cpu-hash-test`          | 1000 SHA256 hashes took 0.7128s                   | 722                 | 1000 SHA256 hashes took 0.8001s                    | 808                | ✅ Flask                                                            |
| `/cpu-sort-test`          | Sorting 1M numbers took 0.2464s                   | 387                 | Sorting 1M numbers took 0.7734s                    | 883                | ✅ Flask                                                            |
| `/cpu-string-concat-test` | Generated 1M strings of length 10 in 1.2966s      | 1303                | Concatenated 100k random strings in 0.1474s        | 159                | ⚠️ Different workloads (Node much faster per 100k vs Flask per 1M) |
| `/memory-million-integer` | Allocated 1000000 integers                        | 39                  | Allocated 1000000 integers                         | 64                 | ✅ Flask                                                            |
| `/json-memory`            | Serialized 10000 objs to JSON in 0.078s (4.28 MB) | 104                 | Serialized 10000 objs to JSON in 0.0402s (3.27 MB) | 120                | ✅ Flask (slightly)                                                 |
| `/memory-large-list`      | Allocated list of 10M floats (~76.29 MB)          | 1027                | Allocated list of 10M floats (~76.29 MB)           | 696                | ✅ Node                                                             |
| `/memory-large-dict`      | Allocated dict with 100k keys × 100 values        | 982                 | Allocated dict with 100k keys × 100 values         | 696                | ✅ Node                                                             |
| `/io-file-write-test`     | Wrote 1M lines to file in 0.1688s                 | 177                 | Wrote 1M lines to file in 0.7911s                  | 803                | ✅ Flask                                                            |
| `/io-file-read-test`      | Read 1,000,000 lines in 0.1887s                   | 214                 | Read 1,000,001 lines in 0.1368s                    | 144                | ✅ Node                                                             |

