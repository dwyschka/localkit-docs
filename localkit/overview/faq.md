---
title: "FAQ: Offline Use, DNS, Home Assistant, Bluetooth"
description: "Frequently asked questions about running PETKIT feeders, litter boxes and water fountains locally with Localkit, without the PETKIT cloud."
---

# FAQ

::: details Can I use PETKIT devices without the PETKIT cloud?
Yes. Localkit replaces the PETKIT cloud with a server on your own network. Your feeders, litter boxes and water fountains sign up, report their state and take commands from Localkit instead of PETKIT's servers, and you control them in the Localkit web panel or in Home Assistant. No PETKIT account is needed.
:::

::: details Does Localkit work without an internet connection?
Yes. Once Localkit and the device firmware are installed, your devices talk only to Localkit on your local network. Feeding schedules, cleaning, the camera live view, recordings and Home Assistant keep working with the internet unplugged, because everything the panel needs, down to the video player, ships with Localkit. Only the update checks and firmware downloads need internet.
:::

::: details Why do I need my own DNS server?
The devices reach their MQTT broker under a PETKIT cloud name (`*.iot-as-mqtt.eu-central-1.aliyuncs.com`), so that name has to resolve to the Localkit Broker in every setup. Devices that were set up with the PETKIT app also need the PETKIT API domains redirected to Localkit; devices set up with [Bluetooth provisioning](./provisioning) do not. A DNS server like AdGuard Home or Pi-hole that supports custom entries does both — see [DNS Setup](./dns).
:::

::: details Can a PETKIT Bluetooth fountain work without a relay device?
Not with Localkit. The W5 fountain and the K3 spray have no WiFi, so Localkit reaches them only through a WiFi PETKIT device acting as a Bluetooth proxy, such as a Pura Max or a Yumshare (see [Bluetooth Devices](../bluetooth-devices/overview)). For a W5 on its own, the separate [PetkitW5BLEMQTT](https://github.com/slespersen/PetkitW5BLEMQTT) library talks to it over Bluetooth from a Linux host and publishes it to Home Assistant over MQTT discovery.
:::

::: details How is Localkit different from the PETKIT integrations in HACS?
The HACS integrations for Home Assistant log in with your PETKIT account and talk to the PETKIT cloud, so they stop working when the cloud or your internet connection is down. Localkit takes the cloud out completely: the devices talk to a server on your own network, and Home Assistant is optional. See [Localkit compared](../compare).
:::

::: details Is Localkit free and open source?
Yes. Localkit is free and stays free; there are no paid features or subscriptions. It is open source under the [AGPL-3.0](https://github.com/dwyschka/localkit/blob/main/LICENSE), and the source code is on [GitHub](https://github.com/dwyschka/localkit). If you want to give something back, see [Support the Localkit Project](../support).
:::

::: details Why should I not use a wildcard redirect for aliyuncs.com?
Do **not** redirect the whole `aliyuncs.com` domain (e.g. `aliyuncs.com` or `*.aliyuncs.com`). Only the device-specific MQTT subdomain `*.iot-as-mqtt.eu-central-1.aliyuncs.com` may point to the Localkit Broker — see [DNS](./dns).

`aliyuncs.com` is Aliyun's shared cloud domain. A domain-wide wildcard redirect also captures unrelated Aliyun endpoints used by your devices and other clients on your network, and routes them to the Localkit Broker, which cannot answer them. This can break device connectivity and unrelated services, and is hard to debug because the failures appear to come from the device, not the DNS setup.
:::

::: details Why does each container need its own IP address?
Devices connect on fixed, well-known ports (e.g. 443 for MQTT). Since port rewriting is not possible, each container must be reachable on a dedicated IP to avoid conflicts.
:::

::: details Is Home Assistant supported?
Yes, Localkit integrates with Home Assistant via MQTT. Devices are automatically discovered and appear as native entities.
:::

::: details Is Home Assistant required?
No, Home Assistant is optional. Localkit works fully without it.
:::

::: details What is BYPASS_AUTH?
With `BYPASS_AUTH=true`, every request to the Web UI is logged in as the **first user** automatically, so there is no login screen. That also means **anyone who can reach the Web UI on your network** gets in without a password — only use it on a network you trust.

The container image ships with `BYPASS_AUTH=false`, so with the compose file from [Installation](./installation) you get a normal login. Two setups behave differently:

- The development `docker-compose.yml` in the Localkit repository sets `BYPASS_AUTH=true`.
- Without the variable in `.env` at all, for example on a bare-metal install, Localkit defaults to `true`. Set `BYPASS_AUTH=false` there for a normal login.
:::

::: details Why does the provisioning wizard stay greyed out?
Web Bluetooth needs a **secure page** and a **Chromium-based browser** — Chrome or Edge on desktop or Android. Firefox, Safari and iOS cannot provision at all. The Web UI redirects to HTTPS on its own, so the page is secure once your browser has accepted the certificate (see below); behind your own reverse proxy, make sure it serves HTTPS too. The wizard prints the reason in a notice above the form.
:::

::: details My browser warns about the certificate
Localkit generates its own self-signed certificate on first start (kept in the storage volume), so your browser does not know it and warns once. Accept it, or put your own certificate in front of the container. Every installation has its own certificate — see [Installation](./installation).
:::

## Devices

::: details Why does the firmware need to be modified?
Petkit secures MQTT connections using their own Certificate Authority (CA). Since a valid certificate signed by their CA cannot be obtained, the firmware must be patched to trust a custom CA — allowing Localkit to act as the MQTT broker.
:::

::: details Can I revert to the original firmware?
Not yet — reverting to the original stock firmware is currently not implemented, but it is planned.

For most embedded Linux models there is an uninstall script for installer version **1.0.0**, at `https://tool.localkit.io/scripts/<type>/1.0.0/uninstall` — the command is on each device page where one exists. It removes the files of that version again and restores the original app-run script. Newer installer versions (and `latest`) and some models (such as the Yumshare Solo Gen 2) have no uninstall script yet.
:::

::: details Do I have to open or solder my device?
No. Every device gets its modified firmware over the network — by OTA or, for the embedded Linux models, over telnet after [Bluetooth provisioning](./provisioning). A soldering iron, an FTDI adapter and a serial terminal are only needed if the firmware update fails — see [Requirements](./requirements#hardware).
:::

::: details How do I update the Localkit installer on a camera?
Press **Update** on the device card or in the device page header. Localkit compares the installer version on the camera with the latest published one and, after asking, installs it over telnet; the **Update log** shows the installer's output while it runs. New versions are announced behind the bell in the panel — see [Updates](./web-ui#updates).
:::

::: details Are Bluetooth devices read-only?
The K3 is read-only — it is triggered by its linked Pura Max. The W5 supports commands (power, mode, filter reset) via any proxy-capable device.
:::

::: details How do I obtain my Bluetooth Credentials?
Use the following page: https://tool.localkit.io/cloud, login to your Petkit account and you will get an overview of your Bluetooth devices.
:::

::: details How can I add a new device?
Open **Provisioning** in the Web UI (or press **Provision Device** on the device list) and hand the factory-fresh device your WiFi credentials and this server's address over Bluetooth — see [Bluetooth Provisioning](./provisioning). The device never contacts the PetKit cloud, so neither the PetKit app nor a cloud account is needed.

A device can still be set up through the PetKit app first; it then shows up in Localkit on its own.

BLE accessories such as the W5 and K3 cannot be provisioned this way — link them to a WiFi device that acts as their proxy instead (see [Bluetooth Devices](../bluetooth-devices/overview)).
:::

::: details My device is not supported
Contact me on Discord, GitHub or by email at [support@localkit.io](mailto:support@localkit.io). See [My Device Is Not Supported](../unsupported-device) for what to send.

If its type is not implemented yet, Localkit will still answer its sign-up, server info, device info and heartbeat, so the device stays on your server instead of going back to the cloud. It appears as *Unknown Device (`<type>`)* with an **unknown device** badge, gets no actions or settings, and everything it publishes over MQTT is written to `storage/logs/localkit_unknown_topics-<date>.log` (one file per day) — the starting point for adding real support. See [Unsupported Device Types](./web-ui#unsupported-device-types).
:::
