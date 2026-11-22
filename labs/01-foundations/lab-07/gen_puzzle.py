"""Chapter 1, Lab 7: builds message.txt (layered encoding) and secret.enc (real AES encryption). Needs openssl."""
import base64, subprocess, urllib.parse
PASSPHRASE = "orbit-lantern-42"
FLAG = "PB{encoding-is-not-encryption}"
msg = f"Layer check passed! The passphrase is: {PASSPHRASE}"
layer = urllib.parse.quote(msg, safe="")                    # layer 1: URL (percent) encoding
layer = base64.b64encode(layer.encode()).decode()           # layer 2: Base64
layer = layer.encode().hex()                                # layer 3: hex
open("message.txt", "w").write(layer + "\n")
subprocess.run(["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-pass", f"pass:{PASSPHRASE}", "-out", "secret.enc"],
               input=(FLAG + "\n").encode(), check=True)
print("wrote message.txt and secret.enc")
