#!/usr/bin/env bash
set -euo pipefail

# Public CA certificates only; the truststore password protects no private key.
task_ca_dir=$(mktemp -d)
trap 'rm -f "$task_ca_dir"/rds-*.pem "$task_ca_dir"/rds.p12 "$task_ca_dir"/bundle.pem; rmdir "$task_ca_dir"' EXIT
curl --fail --silent --show-error --location --proto '=https' \
  https://truststore.pki.rds.amazonaws.com/ap-southeast-2/ap-southeast-2-bundle.pem \
  --output "$task_ca_dir/bundle.pem"
awk -v folder="$task_ca_dir" '/-----BEGIN CERTIFICATE-----/ { number++ } number > 0 { print > (folder "/rds-" number ".pem") }' "$task_ca_dir/bundle.pem"
for task_cert in "$task_ca_dir"/rds-*.pem; do
  keytool -importcert -noprompt -storetype PKCS12 -storepass changeit \
    -alias "$(basename "$task_cert" .pem)" -file "$task_cert" -keystore "$task_ca_dir/rds.p12"
done
install -o ec2-user -g ec2-user -m 644 "$task_ca_dir/rds.p12" /opt/umcine/rds-truststore.p12
install -o ec2-user -g ec2-user -m 644 "$task_ca_dir/bundle.pem" /opt/umcine/rds-bundle.pem
