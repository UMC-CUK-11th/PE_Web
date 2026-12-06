#!/usr/bin/env bash
set -euo pipefail

# Run once on a fresh Amazon Linux 2023 EC2 instance. Secrets are supplied
# separately through /etc/umcine/umcine.env and are never part of user data.
dnf install -y java-21-amazon-corretto-headless mariadb1011
install -d -o ec2-user -g ec2-user -m 755 /opt/umcine
install -d -o root -g root -m 700 /etc/umcine
java -version
