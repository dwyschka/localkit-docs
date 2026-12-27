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

A soldering iron, FTDI adapter, and terminal are only required for devices that need a manipulated firmware (e.g. [YumShare Solo](/devices/yumshare-solo)).

::: info
For most devices, no additional hardware is needed beyond your network setup.
:::

The embedded Linux models (Yumshare Dual Gen2, Purobot Crystal, Purobot Max, Purobot Ultra, Eversweet Ultra) are set up with [Bluetooth provisioning](./provisioning) and then reach their shell over telnet — no opening, soldering or FTDI adapter is involved. The **Yumshare Solo** is the exception and is documented [on its page](../devices/yumshare-solo#physical-access).

### Why does my device need a manipulated firmware?

Petkit only allows MQTT connections secured with SSL/TLS using their own Certificate Authority (CA). Since we cannot obtain a valid certificate signed by their CA, the firmware needs to be modified to  trust a custom CA — allowing Localkit to act as the MQTT broker.

### Devices
Devices marked with 🔨 are on beta-support. Please report any issues you encounter.
