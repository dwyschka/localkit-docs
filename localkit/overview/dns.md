---
title: "DNS Setup: Redirect the PETKIT Cloud Domains"
description: "Redirect the PETKIT cloud domains to Localkit with your own DNS server, so your devices talk to your local server instead of the cloud."
---

# DNS

### Overview

Localkit intercepts the device's cloud communication by redirecting the PETKIT cloud domains to the local containers via DNS: the two API domains go to Localkit, the device MQTT subdomain goes to the Localkit Broker. The IP addresses below are examples; use the addresses of your own containers.

| Domain                | Redirects To | Container |
|-----------------------|---|---|
| `api.eu-pet.com`      | `10.10.46.105` | Localkit |
| `api-eu.petkt.com` | `10.10.46.105` | Localkit |
| `*.iot-as-mqtt.eu-central-1.aliyuncs.com` | `10.10.46.101` | Localkit Broker |

::: tip Bluetooth provisioning
A device set up with [Bluetooth provisioning](./provisioning) is given Localkit's address directly and does not need the two API redirects. The MQTT subdomain still has to point to the Localkit Broker.
:::

::: info
The region `eu-central-1` may differ depending on your initial device region. Adjust accordingly.
:::

### Device Subdomain

Every device in Localkit needs its own subdomain. Enter the desired subdomain in Localkit and add the corresponding DNS entry pointing to the Localkit Broker IP.

![DNS rewrite for the PETKIT domains](../public/dns.png)

For example: `localkit.iot-as-mqtt.eu-central-1.aliyuncs.com` → `10.10.46.101`

### Initial Setup

When setting up a device for the first time, the device's default cloud MQTT URL must be blocked in your DNS server before flashing the firmware. This forces the device to use the redirected domain from the start.

After the DNS entries are in place and Localkit is running, install the prepared firmware on your devices — this is usually done via OTA update.

### OTA 
For OTA to work, you need to add the following DNS entries to your DNS server:
| Domain                | Redirects To | Container |
|-----------------------|---|---|
| `noresolv-localkit-io.iot-as-mqtt.eu-central-1.aliyuncs.com`      | `127.0.0.1` | — (loopback, no container) |

When OTA is enabled, the connection to MQTT is resolved to localhost, so the HTTP-Fallback is used.
