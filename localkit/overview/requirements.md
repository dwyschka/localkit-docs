---
title: "Requirements: Docker, DNS and Bluetooth"
description: "What you need to run Localkit: Docker, a host on your network, DNS or Bluetooth provisioning, and the supported PETKIT devices."
---

# Requirements

### Software

| Requirement | Link | Required |
|---|---|---|
| Docker | [docker.com](https://www.docker.com/) | Yes |
| Docker Compose | [docs.docker.com/compose](https://docs.docker.com/compose/) | Yes |
| DNS Server | [AdGuard Home](https://adguard.com/en/adguard-home/overview.html) / [Pi-hole](https://pi-hole.net/) | Yes, see [below](#dns-server) |
| Home Assistant | [home-assistant.io](https://www.home-assistant.io/) | Optional |
| Generic MQTT Broker | | Optional |
| Chrome or Edge | [google.com/chrome](https://www.google.com/chrome/) / [microsoft.com/edge](https://www.microsoft.com/edge) | Optional (only for [Bluetooth provisioning](./provisioning)) |

### DNS server

What the DNS server has to answer depends on how a device is set up:

| Setup | PETKIT API domains | Device MQTT subdomain |
|---|---|---|
| [Bluetooth provisioning](./provisioning) with Localkit's address | Not needed: the device is given Localkit's address directly | Needed |
| Device that was set up with the PETKIT app | Needed | Needed |

The device MQTT subdomain (`*.iot-as-mqtt.eu-central-1.aliyuncs.com`) has to resolve to the Localkit Broker in every setup, and OTA needs one more entry. All records are listed on [DNS Setup](./dns).

### Hardware

No extra hardware is needed. Every device gets its modified firmware over the network: the ESP32 models by OTA, the embedded Linux models (Yumshare Solo Gen 1 and Gen 2, Yumshare Dual Gen2, Purobot Crystal, Purobot Max, Purobot Ultra, Eversweet Ultra) after [Bluetooth provisioning](./provisioning) over telnet — no opening the device, no soldering.

::: info Only if the firmware update fails
A soldering iron, an FTDI adapter and a serial terminal are only needed when the firmware update does not go through and the device has to be reached over its serial port instead — see [Physical Access](../devices/yumshare-solo#physical-access) on the Yumshare Solo page.
:::

### Why does my device need a manipulated firmware?

Petkit only allows MQTT connections secured with SSL/TLS using their own Certificate Authority (CA). Since we cannot obtain a valid certificate signed by their CA, the firmware needs to be modified to  trust a custom CA — allowing Localkit to act as the MQTT broker.

### Devices
Devices marked **(Beta)** have beta support. Please report any issues you encounter. All supported models are listed on [Supported Devices](../supported-devices).
