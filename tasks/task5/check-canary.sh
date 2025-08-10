#!/bin/bash
set -e

echo "▶️ Checking canary release (90% v1, 10% v2)..."

v1_count=0
v2_count=0

for i in {1..100}; do
    resp=$(curl -s http://localhost:9090/ping)
    if [[ "$resp" == *"v1"* ]]; then
        ((v1_count++))
    elif [[ "$resp" == *"v2"* ]]; then
        ((v2_count++))
    fi
done

echo "v1: $v1_count/v2: $v2_count"
