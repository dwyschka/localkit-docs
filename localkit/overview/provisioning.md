---
title: "Bluetooth Provisioning without the PETKIT App"
description: "Set up a factory-fresh PETKIT device over Bluetooth from your browser \u2014 WiFi, server and timezone, without the PETKIT app or a cloud account."
---

# Bluetooth Provisioning

Localkit can hand a factory-fresh device its WiFi credentials, this server's address and its timezone **over Bluetooth, from the Web UI**. The device never contacts PetKit's cloud: no PetKit app and no cloud account is involved. The device is told which server to call, so with `PETKIT_PROVISION_SERVER` or `PETKIT_LOCAL_IP` set (or Localkit's address typed into the wizard) no redirect of the PETKIT API domains is needed either; with neither set, the wizard suggests PETKIT's own API address, which only reaches Localkit where DNS redirects it (see [the server address order](#the-wizard)). The device MQTT subdomain always has to resolve to the Localkit Broker, see [DNS Setup](./dns).

Open **Provisioning** in the top navigation, or press **Provision Device** in the header of the device list. Both open the same wizard.

## Requirements

- A **secure page**. Web Bluetooth only exists on HTTPS or `localhost`. The container serves HTTPS on port 443 with a self-signed certificate, so accept that certificate once; on a plain `http://<ip>` the wizard shows a notice instead of the form.
- A **Chromium-based browser** on desktop or Android — Chrome or Edge. Firefox, Safari and everything on iOS cannot provision. The page says so itself when either requirement is missing.
- The device in **pairing mode**: hold its WiFi/reset button until it announces itself.
- A **2.4 GHz** network. No PetKit device joins 5 GHz.

## The Wizard

![The Bluetooth provisioning wizard in the Localkit panel](/localkit-provisioning.png)

Fill in four fields and press **Start provisioning**. Your browser then asks you to pick the `Petkit_…` device it can see.

| Field | Meaning |
|---|---|
| WiFi name (SSID) | The network the device should join. Case-sensitive. |
| WiFi password | Handed to the device over Bluetooth. It is never posted to the Localkit server. |
| Server address | Where the device sends its API calls. Must be reachable from the device itself — an IP address, not a `.local` name. |
| Device timezone | UTC offset the device stores and stamps onto its recordings. |

The server address is sent as plain `http://` even if you type `https://`, because the devices speak plain HTTP to the API and cannot verify a certificate for a LAN address. The wizard also warns when the address uses a `.local` name or a port other than 80: the ESP32 models (`t4`, `d3`, `d4`) only ever talk to port 80.

If every device joins the same network, prefill the first two fields with `LOCALKIT_PROVISIONING_WIFI_SSID` and `LOCALKIT_PROVISIONING_WIFI_PASSWORD` (see [Environment Variables](#environment-variables)).

The server address defaults to what `dev_serverinfo` hands the device — the same answer over HTTP and over MQTT, so a device is never told two different addresses. The address is resolved in this order:

1. `PETKIT_PROVISION_SERVER` — a whole URL (an `https` endpoint, a port or a reverse-proxy name are allowed). It wins when set.
2. `PETKIT_LOCAL_IP` — the older knob, just this host's LAN address; it is wrapped in `http://<ip>/6/`. A scheme in the value is tolerated.
3. otherwise `http://api-eu.petkt.com/6/` — PetKit's own European API, right for a setup where DNS still redirects that name to Localkit.

Do not set both; the whole URL wins. The timezone defaults to the panel's own `APP_TIMEZONE`, rounded to the quarter hour the picker offers. Both are only defaults; what you type wins for that run.

::: info The container's HTTPS side
The panel offers the same page over `https://` in a banner when it is reached over plain HTTP, which is also the quickest way to get a secure page for Web Bluetooth — see [Web UI](./web-ui#https-hint). The certificate is self-signed, so your browser warns once.
:::

## What Happens After the Handshake

The wizard polls Localkit and walks through four steps, in order:

1. **Bluetooth** — the credentials, server address and timezone are written to the device.
2. **Device** — the device joins the WiFi and signs up. A device that arrives without an id — which is every device that was never in PetKit's cloud — is given one, counted up from `LOCALKIT_DEVICE_ID_BASE` (default `10000000`). Until then, its card in the device list shows `PROVISIONING` instead of a working state.
3. **Wait for Heartbeat** — the device's first heartbeat. Because a freshly provisioned device has no telnetd running yet, every heartbeat while the `provisioning` flag is set also carries a root shell command that starts one (see `LOCALKIT_PROVISIONING_TELNET_COMMAND`). This is what makes the device reachable over telnet for the step that installs Localkit on it.
4. **Telnet** — Localkit connects to port 23 on the device. Telnet answering is the finish line: the flag comes off, the automatic per-device debug logging is switched off again, and the device goes back to a normal heartbeat. Its id, secret and MQTT configuration stay as they were.

Each step has its own patience — roughly two minutes for the sign-up and the heartbeat, ninety seconds for telnet. When one runs out, the wizard stops on that step rather than spinning forever, and tells you what to check. **Keep waiting** retries the heartbeat and telnet steps; **Delete device** throws away the device the failed run left behind, and asks first whether that device was created by this run or already existed.

## Install Scripts and the Device Shell

Once telnet answers, the device is reachable and the wizard's console can run commands on it as root — exactly as a telnet client would.

- **Execute Script** opens an editor for one command or a whole script. A multi-line script is written to the device and run there, so loops and `if` blocks behave the way they read.
- **Run install scripts** appears only if steps were configured in `localkit.provisioning.install_steps` in `config/localkit.php` (empty by default). Each entry has a `name`, a one-line `description` and the `command` to run; nothing runs without being asked for, and each step's output is printed to the console as it finishes.

The Localkit install scripts themselves are published per model by the tool host — for example `/scripts/t6/<version>/install` for the Purobot Ultra. Use the version the console shows.

::: info Telnet credentials
The shell login uses `DEVICE_TELNET_USERNAME` / `DEVICE_TELNET_PASSWORD`, which default to the vendor's own root account. See the *How to connect* section of your device's page.
:::

## Panel settings
The WiFi defaults, server address, telnet credentials and OTA repository are also editable under **System → Configuration → Devices** — see [System Configuration](./configuration#devices). A value saved there overrides the matching `.env` variable, and leaving a secret field empty keeps the stored one.

## Environment Variables

| Variable | Default | Purpose |
|---|---|---|
| `LOCALKIT_PROVISIONING_WIFI_SSID` | (empty) | WiFi the provisioning form opens with. Only prefilled in the browser. |
| `LOCALKIT_PROVISIONING_WIFI_PASSWORD` | (empty) | Password that goes with it. Handed to the device over Bluetooth; never posted back to Localkit. |
| `LOCALKIT_PROVISIONING_TELNET_COMMAND` | `telnetd &` | Root shell command the heartbeat sends to a device that is still being provisioned. If your firmware starts telnetd itself, or you want the command to never stack processes across heartbeats, use the idempotent variant from `.env.example`: `pidof telnetd >/dev/null 2>&1 || busybox telnetd`. |
| `LOCALKIT_DEVICE_ID_BASE` | `10000000` | Where Localkit starts numbering devices that sign up without an id of their own. |
| `DEVICE_TELNET_USERNAME` / `DEVICE_TELNET_PASSWORD` | vendor root account | Login the wizard, the install-step runner and **Reboot** use on the device. Also editable under **System → Configuration → Devices**. |
| `PETKIT_PROVISION_SERVER` | (unset) | Whole URL devices are told to call; wins over `PETKIT_LOCAL_IP`. Allows `https`, a port or a proxy name. |
| `PETKIT_LOCAL_IP` | (unset) | The older knob: this host's LAN address, wrapped in `http://<ip>/6/`. With neither set, `http://api-eu.petkt.com/6/` is used. |

`localkit.provisioning.install_steps` is configured in `config/localkit.php`, not through the environment.

## Limitations

- **Bluetooth-only accessories are not provisioned here.** A device whose advertised name starts with `Petkit_W5`, `Petkit_W4`, `Petkit_CTW2`, `Petkit_CTW3`, `Petkit_K2` or `Petkit_K3` has no WiFi to configure; link it to a proxy device instead — see [Bluetooth Devices](../bluetooth-devices/overview).
- **Provisioning needs Web Bluetooth**, and therefore a Chromium-based browser on a secure page. There is no server-side fallback.
- **A device whose firmware does not accept the remote command** signs up and heartbeats, but the Telnet step never finishes. The wizard says so and offers the device for deletion; you would then have to reach its shell another way before installing Localkit on it.
- **The WiFi password is only ever in the browser.** If you reload the page mid-run, the form starts empty again — refill it or set the `LOCALKIT_PROVISIONING_WIFI_*` defaults.
- **A device type Localkit has no implementation for can still be provisioned.** It is registered and kept online, but cannot be controlled; see [Unsupported Device Types](./web-ui#unsupported-device-types).
- **The wizard is one run at a time.** The marks that recognise "the device being set up" live in the cache for 30 minutes, and starting a second run before the first device has come online takes them over.
