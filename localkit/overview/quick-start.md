---
title: "Quick Start: PETKIT Without the Cloud"
description: "The short path from nothing to a PETKIT device on your own Localkit server: secrets, network, Docker Compose, a first user and Bluetooth provisioning."
---

# Quick Start

The short path to a first PETKIT device running on Localkit. Each step links to the page with the details; follow those if something here does not fit your network.

**You need:** a Linux host with Docker and Docker Compose, two free IP addresses in your LAN, a DNS server whose records you can edit (AdGuard Home, Pi-hole or dnsmasq), and Chrome or Edge for the Bluetooth setup. The full list is on [Requirements](./requirements).

## 1. Create a folder and the secrets

```shell
mkdir localkit && cd localkit
cat >> .env <<EOF
LOCALKIT_S3_KEY=GK$(openssl rand -hex 16)
LOCALKIT_S3_SECRET=$(openssl rand -hex 32)
GARAGE_RPC_SECRET=$(openssl rand -hex 32)
GARAGE_ADMIN_TOKEN=$(openssl rand -hex 32)
GARAGE_METRICS_TOKEN=$(openssl rand -hex 32)
EOF
```

Run this once only. Then create `./s3/garage.toml` as shown under [Garage Configuration](./installation#garage-configuration).

## 2. Give the containers their own addresses

Localkit and the Localkit Broker each need their own IP address, because the devices connect on fixed ports. The compose file uses an external macvlan network called `eth0`. Create it with your own subnet, gateway and the host's network interface (`parent`):

```shell
docker network create -d macvlan \
  --subnet=10.10.46.0/24 --gateway=10.10.46.1 \
  -o parent=eth0 eth0
```

Pick two unused addresses in that subnet for the containers; the examples use `10.10.46.105` (Localkit) and `10.10.46.101` (Broker). Why separate IPs are needed is explained under [Installation](./installation#overview).

## 3. Start Localkit

Copy the compose file from [Installation → Docker Compose](./installation#docker-compose) into `docker-compose.yml`, put your two addresses in it, and start it:

```shell
docker compose up -d
docker compose exec localkit php artisan make:filament-user
```

Open `https://10.10.46.105` (your Localkit address) and accept the self-signed certificate once. In **System → Configuration**, set the **server address** to the same address and the **S3 key and secret** from your `.env`.

## 4. Add the DNS records

Point the device MQTT subdomain at the Broker, and the PETKIT API domains at Localkit. The records and ready-made recipes for AdGuard Home, Pi-hole and dnsmasq are on [DNS Setup](./dns#recipes).

## 5. Add your first device

For a factory-fresh device, open **Provisioning** in the panel, put the device into pairing mode and enter your WiFi and Localkit's address. The device signs up with Localkit without ever reaching the PETKIT cloud. The wizard then starts telnet on it and offers to install the Localkit firmware on the camera models; the ESP32 models (Pura Max, Fresh Element 3, Fresh Element Solo) get theirs by OTA instead. Details: [Bluetooth Provisioning](./provisioning) and your model's page under [Supported Devices](../supported-devices).

## 6. Optional: Home Assistant

Under **System → Configuration → Integrations**, enter the MQTT broker your Home Assistant uses (for example Mosquitto) and switch on **Enable Home Assistant integration**. Every state and control of the device then shows up in Home Assistant as a native entity. See [Home Assistant](./homeassistant).

## Something does not work?

- The device does not show up: check the DNS records with `nslookup` ([Check it](./dns#check-it)) and that the device uses your DNS server.
- The provisioning wizard stays greyed out: it needs HTTPS and Chrome or Edge, see the [FAQ](./faq).
- Anything else: the [FAQ](./faq), or ask on [Discord](https://discord.gg/pprJVBsESd).
