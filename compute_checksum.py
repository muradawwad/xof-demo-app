#!/usr/bin/env python3
import json
import hashlib
import sys

def compute_checksum(file_path):
    with open(file_path, 'r') as f:
        data = json.load(f)
    
    # Extract payload
    payload = data.get('payload')
    if not payload:
        print("Error: No payload found in envelope")
        return None
    
    # Encode to compact JSON (no whitespace, preserve order like Kotlin)
    # Note: Python dicts preserve insertion order (Python 3.7+)
    canonical = json.dumps(payload, separators=(',', ':'), sort_keys=False, ensure_ascii=False)
    
    # Compute SHA-256
    checksum = hashlib.sha256(canonical.encode('utf-8')).hexdigest()
    
    return checksum, canonical

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python3 compute_checksum.py <envelope.json>")
        sys.exit(1)
    
    file_path = sys.argv[1]
    result = compute_checksum(file_path)
    
    if result:
        checksum, canonical = result
        print(f"Checksum: {checksum}")
        print(f"\nCanonical payload (first 200 chars):")
        print(canonical[:200] + "...")
    else:
        sys.exit(1)

