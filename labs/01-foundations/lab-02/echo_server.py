"""Chapter 1, Lab 2: a tiny TCP echo server. Binds to loopback only, so nothing else can reach it."""
import socket

HOST, PORT = "127.0.0.1", 9000

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind((HOST, PORT))
    srv.listen()
    print(f"listening on {HOST}:{PORT} (Ctrl+C to stop)", flush=True)
    while True:
        conn, addr = srv.accept()
        with conn:
            print("connection from", addr, flush=True)
            data = conn.recv(1024)
            if data:
                conn.sendall(b"echo: " + data)
