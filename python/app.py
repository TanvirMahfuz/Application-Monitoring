from flask import Flask
import numpy as np
import time
import json
import hashlib
import random
import string
from prometheus_flask_exporter import PrometheusMetrics

app = Flask(__name__)

# ---------------- PROMETHEUS METRICS ---------------- #
metrics = PrometheusMetrics(app, defaults_prefix='flask_app')
metrics.info('app_info', 'Application info', version='1.1.0')

cpu_histogram = metrics.summary(
    'cpu_endpoint_duration_seconds',
    'Time spent processing CPU-intensive endpoints'
)
memory_histogram = metrics.summary(
    'memory_endpoint_duration_seconds',
    'Time spent processing Memory-intensive endpoints'
)


# ---------------- HOME ---------------- #
@app.route('/')
def home():
    return "Hello from Flask server!"

# ---------------- CPU TESTS ---------------- #
@app.route('/cpu-prime-test')
@cpu_histogram
def cpu_prime_test():
    limit = 100_000
    primes = []
    for i in range(2, limit + 1):
        if all(i % j != 0 for j in range(2, int(i**0.5) + 1)):
            primes.append(i)
    return f"Calculated {len(primes)} primes up to {limit}"

@app.route('/cpu-fibonacci-test')
@cpu_histogram
def cpu_fib_test():
    def fib(n):
        if n <= 1:
            return n
        return fib(n-1) + fib(n-2)
    n = 30
    start = time.time()
    result = fib(n)
    duration = time.time() - start
    return f"fib({n}) = {result}, took {duration:.4f}s"

@app.route('/cpu-hash-test')
@cpu_histogram
def cpu_hash_test():
    data = "x" * (10**6)
    start = time.time()
    for _ in range(1000):
        hashlib.sha256(data.encode()).hexdigest()
    duration = time.time() - start
    return f"1000 SHA256 hashes took {duration:.4f}s"

@app.route('/cpu-sort-test')
@cpu_histogram
def cpu_sort_test():
    arr = [random.random() for _ in range(1_000_000)]
    start = time.time()
    arr.sort()
    duration = time.time() - start
    return f"Sorting 1M numbers took {duration:.4f}s"

@app.route('/cpu-matrix-multiplication-test')
@cpu_histogram
def cpu_matrix_test():
    size = 500
    a = np.random.rand(size, size)
    b = np.random.rand(size, size)
    start = time.time()
    c = np.dot(a, b)
    duration = time.time() - start
    return f"Matrix multiply {size}x{size} took {duration:.4f}s"

@app.route('/cpu-string-concat-test')
@cpu_histogram
def cpu_string_concat_test():
    try:
        start = time.time()
        total_length = 0
        # generate strings on the fly, don't store in memory
        for _ in range(1_000_000):
            s = ''.join(random.choices(string.ascii_letters + string.digits, k=10))
            total_length += len(s)
        duration = time.time() - start
        return f"Generated 1M strings of length 10 (total chars: {total_length}) in {duration:.4f}s"
    except Exception as e:
        return f"Error: {str(e)}", 500


@app.route('/cpu-numpy-operations-test')
@cpu_histogram
def cpu_numpy_ops_test():
    try:
        start = time.time()
        total_sum = 0.0
        total_sq_sum = 0.0
        count = 10_000_000
        chunk_size = 1_000_000  # 1M at a time

        for _ in range(count // chunk_size):
            chunk = np.random.rand(chunk_size)
            total_sum += np.sum(chunk)
            total_sq_sum += np.sum(chunk**2)

        mean = total_sum / count
        std = np.sqrt(total_sq_sum / count - mean**2)
        duration = time.time() - start
        return f"Numpy operations (mean, std, sum) took {duration:.4f}s"
    except Exception as e:
        return f"Error: {str(e)}", 500


# ---------------- MEMORY TESTS ---------------- #
@app.route('/memory-million-integer')
@memory_histogram
def memory_test():
    data = [i for i in range(1_000_000)]
    return f"Allocated {len(data)} integers"

@app.route('/json-memory')
@memory_histogram
def json_memory_test():
    data = {f"user_{i}": {"id": i, "name": f"User{i}", "scores": list(range(100))} for i in range(10_000)}
    start = time.time()
    json_str = json.dumps(data)
    duration = time.time() - start
    return f"Serialized {len(data)} objects to JSON in {duration:.4f}s. Size: {len(json_str)/1024/1024:.2f} MB"

@app.route('/memory-large-list')
@memory_histogram
def memory_large_list():
    data = [random.random() for _ in range(10_000_000)]
    return f"Allocated list of 10M floats. Approx size: {len(data)*8/1024/1024:.2f} MB"

@app.route('/memory-large-dict')
@memory_histogram
def memory_large_dict():
    data = {str(i): [random.random() for _ in range(100)] for i in range(100_000)}
    return f"Allocated dict with 100k keys and 100 values each"

# ---------------- I/O TESTS ---------------- #
@app.route('/io-file-write-test')
@metrics.summary('io_file_write_duration_seconds', 'Time to write a large file')
def io_file_write_test():
    start = time.time()
    with open("temp_large_file.txt", "w") as f:
        for _ in range(1_000_000):
            f.write("This is a line of text for testing I/O performance.\n")
    duration = time.time() - start
    return f"Wrote 1M lines to file in {duration:.4f}s"

@app.route('/io-file-read-test')
@metrics.summary('io_file_read_duration_seconds', 'Time to read a large file')
def io_file_read_test():
    start = time.time()
    with open("temp_large_file.txt", "r") as f:
        lines = f.readlines()
    duration = time.time() - start
    return f"Read {len(lines)} lines from file in {duration:.4f}s"

# ---------------- RUN ---------------- #
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=4000)
