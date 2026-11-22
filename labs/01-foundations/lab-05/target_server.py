"""Chapter 1, Lab 5: opens a few fake services on loopback so you have something to check."""
import socket, threading, time

SERVICES = {9001: b"SSH-2.0-LabServer_1.0\r\n", 9003: b"220 lab ftp ready\r\n", 9005: b""}   # 9002 and 9004 stay closed

def serve(port, banner):
    s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(("127.0.0.1", port)); s.listen()
    while True:
        c, _ = s.accept()
        if banner: c.sendall(banner)
        threading.Timer(1.0, c.close).start()

for p, b in SERVICES.items():
    threading.Thread(target=serve, args=(p, b), daemon=True).start()
print("fake services on 127.0.0.1:", sorted(SERVICES), flush=True)
while True: time.sleep(1)
