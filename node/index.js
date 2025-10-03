// server.js
import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import { Registry, collectDefaultMetrics, Summary, Counter } from 'prom-client';
import { performance } from 'perf_hooks';
import os from 'os';

const app = express();
const port = 3000;

// ---------------- PROMETHEUS METRICS ---------------- //
const register = new Registry();
collectDefaultMetrics({ register });

const cpuSummary = new Summary({
  name: 'cpu_endpoint_duration_seconds',
  help: 'Time spent processing CPU-intensive endpoints',
  labelNames: ['endpoint'],
  registers: [register],
});

const memorySummary = new Summary({
  name: 'memory_endpoint_duration_seconds',
  help: 'Time spent processing Memory-intensive endpoints',
  labelNames: ['endpoint'],
  registers: [register],
});

// Optional: Info metric
const appInfo = new Counter({
  name: 'app_info',
  help: 'Application info',
  labelNames: ['version'],
  registers: [register],
});
appInfo.inc({ version: '1.1.0' });

// ---------------- HOME ---------------- //
app.get('/', (req, res) => {
  res.send('Hello from Node.js server!');
});

// ---------------- CPU TESTS ---------------- //
app.get('/cpu-prime-test', async (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-prime-test' });
  const limit = 100000;
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    let isPrime = true;
    for (let j = 2; j * j <= i; j++) {
      if (i % j === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) primes.push(i);
  }
  end();
  res.send(`Calculated ${primes.length} primes up to ${limit}`);
});

app.get('/cpu-fibonacci-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-fibonacci-test' });
  function fib(n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
  }
  const start = performance.now();
  const result = fib(30);
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`fib(30) = ${result}, took ${duration.toFixed(4)}s`);
});

app.get('/cpu-hash-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-hash-test' });
  const data = 'x'.repeat(1_000_000);
  const start = performance.now();
  for (let i = 0; i < 1000; i++) {
    crypto.createHash('sha256').update(data).digest('hex');
  }
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`1000 SHA256 hashes took ${duration.toFixed(4)}s`);
});

app.get('/cpu-sort-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-sort-test' });
  const arr = Array.from({ length: 1_000_000 }, () => Math.random());
  const start = performance.now();
  arr.sort((a, b) => a - b);
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`Sorting 1M numbers took ${duration.toFixed(4)}s`);
});

app.get('/cpu-string-concat-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-string-concat-test' });
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  const start = performance.now();
  for (let i = 0; i < 100_000; i++) {
    s += Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`Concatenated 100k random strings in ${duration.toFixed(4)}s`);
});

// ---------------- MEMORY TESTS ---------------- //
app.get('/memory-million-integer', (req, res) => {
  const end = memorySummary.startTimer({ endpoint: '/memory-million-integer' });
  const data = Array.from({ length: 1_000_000 }, (_, i) => i);
  end();
  res.send(`Allocated ${data.length} integers`);
});

app.get('/json-memory', (req, res) => {
  const end = memorySummary.startTimer({ endpoint: '/json-memory' });
  const data = {};
  for (let i = 0; i < 10_000; i++) {
    data[`user_${i}`] = { id: i, name: `User${i}`, scores: Array.from({ length: 100 }, (_, j) => j) };
  }
  const start = performance.now();
  const jsonStr = JSON.stringify(data);
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`Serialized ${Object.keys(data).length} objects to JSON in ${duration.toFixed(4)}s. Size: ${(jsonStr.length / 1024 / 1024).toFixed(2)} MB`);
});

// ---------------- I/O TESTS ---------------- //
app.get('/io-file-write-test', (req, res) => {
  const start = performance.now();
  const stream = fs.createWriteStream('temp_large_file.txt');
  for (let i = 0; i < 1_000_000; i++) {
    stream.write('This is a line of text for testing I/O performance.\n');
  }
  stream.end();
  stream.on('finish', () => {
    const duration = (performance.now() - start) / 1000;
    res.send(`Wrote 1M lines to file in ${duration.toFixed(4)}s`);
  });
});

app.get('/io-file-read-test', (req, res) => {
  const start = performance.now();
  fs.readFile('temp_large_file.txt', 'utf8', (err, data) => {
    if (err) return res.status(500).send(err.message);
    const lines = data.split('\n');
    const duration = (performance.now() - start) / 1000;
    res.send(`Read ${lines.length} lines from file in ${duration.toFixed(4)}s`);
  });
});

// ---------------- METRICS ENDPOINT ---------------- //
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});




// ---------------- CPU MATRIX MULTIPLICATION ---------------- //
app.get('/cpu-matrix-multiplication-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-matrix-multiplication-test' });
  const size = 500;
  const a = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Math.random())
  );
  const b = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Math.random())
  );

  const start = performance.now();
  const c = Array.from({ length: size }, () => Array(size).fill(0));
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      for (let k = 0; k < size; k++) {
        c[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`Matrix multiply ${size}x${size} took ${duration.toFixed(4)}s`);
});

// ---------------- CPU NUMPY-LIKE OPERATIONS ---------------- //
app.get('/cpu-numpy-operations-test', (req, res) => {
  const end = cpuSummary.startTimer({ endpoint: '/cpu-numpy-operations-test' });
  const count = 10_000_000;
  const arr = Float64Array.from({ length: count }, () => Math.random());

  const start = performance.now();
  let sum = 0;
  let sqSum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
    sqSum += arr[i] * arr[i];
  }
  const mean = sum / count;
  const std = Math.sqrt(sqSum / count - mean * mean);
  const duration = (performance.now() - start) / 1000;
  end();
  res.send(`JS operations (mean=${mean.toFixed(5)}, std=${std.toFixed(5)}, sum=${sum.toFixed(2)}) took ${duration.toFixed(4)}s`);
});

// ---------------- MEMORY LARGE LIST ---------------- //
app.get('/memory-large-list', (req, res) => {
  const end = memorySummary.startTimer({ endpoint: '/memory-large-list' });
  const data = Array.from({ length: 10_000_000 }, () => Math.random());
  end();
  res.send(`Allocated list of 10M floats. Approx size: ${(data.length * 8 / 1024 / 1024).toFixed(2)} MB`);
});

// ---------------- MEMORY LARGE DICT ---------------- //
app.get('/memory-large-dict', (req, res) => {
  const end = memorySummary.startTimer({ endpoint: '/memory-large-dict' });
  const data = {};
  for (let i = 0; i < 100_000; i++) {
    data[i] = Array.from({ length: 100 }, () => Math.random());
  }
  end();
  res.send(`Allocated dict with 100k keys and 100 values each`);
});

// ---------------- RUN ---------------- //
app.listen(port, () => {
  console.log(`Node.js server listening at http://localhost:${port}`);
});
