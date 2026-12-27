---
description: "What you need to run Localkit: Docker, a host on your network, DNS or Bluetooth provisioning, and the supported PETKIT devices."
---

# Requirements

### Software

| Requirement | Link | Required |
|---|---|---|
| Docker | [docker.com](https://www.docker.com/) | Yes |
| Docker Compose | [docs.docker.com/compose](https://docs.docker.com/compose/) | Yes |
| DNS Server | [AdGuard Home](https://adguard.com/de/adguard-home/overview.html) / [Pi-hole](https://pi-hole.net/) | Yes |
| Home Assistant | [home-assistant.io](https://www.home-assistant.io/) | Optional |
| Generic MQTT Broker | | Optional |
| Chrome or Edge | [google.com/chrome](https://www.google.com/chrome/) / [microsoft.com/edge](https://www.microsoft.com/edge) | Optional (only for [Bluetooth provisioning](./provisioning)) |

### Hardware

No extra hardware is needed. Every device gets its modified firmware over the network: the ESP32 models by OTA, the embedded Linux models (Yumshare Solo, Yumshare Dual Gen2, Purobot Crystal, Purobot Max, Purobot Ultra, Eversweet Ultra) after [Bluetooth provisioning](./provisioning) over telnet — no opening the device, no soldering.

::: info Only if the firmware update fails
A soldering iron, an FTDI adapter and a serial terminal are only needed when the firmware update does not go through and the device has to be reached over its serial port instead — see [Physical Access](../devices/yumshare-solo#physical-access) on the Yumshare Solo page.
:::

### Why does my device need a manipulated firmware?

Petkit only allows MQTT connections secured with SSL/TLS using their own Certificate Authority (CA). Since we cannot obtain a valid certificate signed by their CA, the firmware needs to be modified to  trust a custom CA — allowing Localkit to act as the MQTT broker.

### Devices
Devices marked with 🔨 are on beta-support. Please report any issues you encounter.
