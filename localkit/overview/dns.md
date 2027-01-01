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
A device set up with [Bluetooth provisioning](./provisioning) is given Localkit's address directly and does not need the two API redirects, as long as the wizard hands it Localkit's address (`PETKIT_PROVISION_SERVER`, `PETKIT_LOCAL_IP` or typed in) and not PETKIT's default. The MQTT subdomain still has to point to the Localkit Broker.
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

## Recipes

The records are the same everywhere; only where you enter them differs. The examples use the addresses from the [installation](./installation) (`10.10.46.105` for Localkit, `10.10.46.101` for the Localkit Broker) and the `eu-central-1` region; replace them with your own. Your PETKIT devices must use this DNS server, usually because your router hands it out over DHCP.

### AdGuard Home

Open **Filters → DNS rewrites** and add one rewrite per line:

| Domain | Answer |
|---|---|
| `api.eu-pet.com` | `10.10.46.105` |
| `api-eu.petkt.com` | `10.10.46.105` |
| `*.iot-as-mqtt.eu-central-1.aliyuncs.com` | `10.10.46.101` |
| `noresolv-localkit-io.iot-as-mqtt.eu-central-1.aliyuncs.com` | `127.0.0.1` |

AdGuard Home prefers an exact rewrite over a wildcard, so the OTA entry wins over the broker wildcard.

### Pi-hole

**Local DNS Records** only take exact names, and the broker needs a wildcard, so put all four entries in as dnsmasq lines. In Pi-hole v6, open **Settings → All settings → Miscellaneous** (expert mode), add these lines to `misc.dnsmasq_lines` and save:

```ini
address=/api.eu-pet.com/10.10.46.105
address=/api-eu.petkt.com/10.10.46.105
address=/iot-as-mqtt.eu-central-1.aliyuncs.com/10.10.46.101
address=/noresolv-localkit-io.iot-as-mqtt.eu-central-1.aliyuncs.com/127.0.0.1
```

In Pi-hole v5, put the same lines in `/etc/dnsmasq.d/99-localkit.conf` and run `pihole restartdns`.

### dnsmasq

On a plain dnsmasq (or OpenWrt, which uses it), the same four lines go into the configuration, for example `/etc/dnsmasq.d/localkit.conf`; restart dnsmasq afterwards. `address=/name/ip` answers for the name and every name below it, which makes the broker line the wildcard. The longest match wins, so the OTA line takes precedence over it.

### Check it

Ask your DNS server directly (here at `192.168.1.2`) from any machine on the network:

```bash
nslookup api-eu.petkt.com 192.168.1.2
nslookup test.iot-as-mqtt.eu-central-1.aliyuncs.com 192.168.1.2
```

The first must answer with the Localkit address, the second with the broker address. Do **not** redirect `aliyuncs.com` as a whole; see the [FAQ](./faq) for why.
