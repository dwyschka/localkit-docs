---
title: "Web UI: Device Cards, Live View and Logs"
description: "The Localkit web panel: device cards, camera live view, activities, logs, services, updates and the HTTPS redirect."
---

# Web UI

The Localkit Web UI is dark only and shows the Localkit logo in the top bar. It is built around a **top-bar navigation** (instead of a sidebar) to leave more room for content, with the navigation centered between the logo and the user menu. The ungrouped entries run **Devices → Bluetooth Devices → Pets → Activities**, followed by **Provisioning**; the **System** group holds **Configuration**, **Logs**, **Services** and **Media**. The top bar holds a **bell** that lists notifications — update announcements (see [Updates](#updates)) show up there.

## HTTPS Hint

The panel redirects every page opened over plain HTTP to the same page over `https://`, with the port described below; `LOCALKIT_HTTPS_REDIRECT=false` turns the redirect off and leaves the hint. The device API is never redirected. The container serves HTTP and HTTPS side by side with a self-signed certificate generated on first start and kept in the storage volume. When the panel is opened over plain HTTP, a banner at the top of every page — including the login page — offers the same page over `https://`: the current path and query are kept, and the host is whichever one you reached the panel by. It is not shown over HTTPS, on a loopback address (`localhost`, `127.0.0.1`, `::1`), or when the hint is switched off. Dismissing it is remembered in the session only, so it comes back once the session has expired; a form post dismisses it and returns to the page it was shown on.

The port is configurable because the shipped `docker-compose.yml` publishes HTTP and HTTPS on different ports (`8080:80` and `8081:443`), so a plain scheme swap would hit the HTTP port with a TLS handshake. `LOCALKIT_HTTPS_PORT` sets the port the link carries and that file sets it to `8081`; `0` drops the hint, and unset keeps a non-standard request port while omitting it at 80/443. Behind another reverse proxy that terminates TLS, set `LOCALKIT_TRUSTED_PROXIES` to the proxy's address, a CIDR range, or a comma-separated list (`*` trusts the calling address) so the panel trusts the proxy's `X-Forwarded-*` headers, knows the connection is already encrypted, and uses `https://` for asset URLs instead of redirecting to itself. By default no proxy is trusted and `X-Forwarded-Proto: https` is ignored, so the redirect loops when a proxy always forwards plain HTTP to Localkit.

## Devices

Devices are shown as a **card grid** (without pagination), which refreshes every 10 seconds. Each card shows:

- The device type and custom name
- The working-state badge and error badge (if any)
- An **unknown device** badge when Localkit has no implementation for the device's type (see [Unsupported Device Types](#unsupported-device-types))
- An MQTT-connected indicator and any linked Bluetooth device
- An OTA-available icon when a firmware update is pending
- For camera devices: a **camera tile** — the last still frame grabbed from the device's rtsp stream, kept on disk and greyed out while the device is offline

Every device action (**Start Feeding**, **Start Cleaning**, **Deep Clean**, **Reboot**, …) is available directly on the card, and the **Activities** button opens the [Activities page](./activity-log#activity-pages-in-the-web-ui) filtered to that device.

Almost every action only appears while the device is **connected over MQTT** — a command sent to a device that is not listening would wait for a reply forever. The exception is **Reboot (Telnet)**, which is offered while the device is unreachable over MQTT: it uses the device's telnet login and is exactly the recovery path you would reach for when MQTT is the thing that is stuck.

Each card only shows the actions its device supports, so an idle litter box offers *Start Cleaning* while a feeder never does. Actions that are only meaningful in a particular state appear when that state is reached — *Stop Maintenance* while maintenance is running, *Reset Error* while the device reports an error.

The device edit page groups common fields into **Device** and **OTA** sections, followed by the device-specific configuration form. The edit page header and the device card offer an **Update** action on devices that have a Localkit installer (`d4h`, `d4sh2`, `w7h`, `t5`, `t6`, `t7`): it compares the version the installer left on the camera with the latest published one and, after asking, installs it over telnet. An **Update log** then opens with the installer's output from the camera, refreshed every three seconds and following new lines while scrolled to the bottom; it can be opened again on its own from the card and the header. The installer restarts the camera, so the connection drops — the log keeps the last lines it read and says when the camera does not answer. A failure is shown the next time the button is pressed. *Update* does not need MQTT and is separate from PetKit's own firmware (`Check OTA`). The header also holds a **Reset Config** action (danger, with confirmation) that overwrites the device's stored configuration — settings, schedule, everything — with its type's defaults and pushes the reset to the device. It cannot be undone.

The device's **IP address** is shown under **Network**. Localkit learns it from the broker, which publishes the source address of every connected client on `localkit/clients`, and stores it under the device's serial number. The value stays empty until the device has connected once and is kept while the device is offline; you can type an address in by hand, and the next connect replaces it with the address the broker sees unless the device offers a **Keep manual IP** switch and it is on.

::: info Debug mode
Each device has a `debug_mode` toggle in its edit form. When enabled, all HTTP requests from that device and all MQTT messages it publishes are logged to a per-device log file, `storage/logs/device_<serial_number>-<date>.log` (one file per day) — useful for troubleshooting (see [Logs page](#logs-page)).
:::

## Provisioning

The **Provisioning** entry in the top navigation (and the **Provision Device** button on the device list) opens the wizard that sets a factory-fresh device up over Bluetooth — WiFi credentials, server address and timezone, without the PetKit app or a DNS redirect. See [Bluetooth Provisioning](./provisioning) for the details.

## Pets

Pets are shown as cards with the pet's first photo, species, weight, gender and colour. Pet photos are uploaded in the edit form with a square crop enforced by the image editor and a minimum of 512×512 pixels — they double as the reference photos for [pet recognition](./activity-log#pet-recognition-discern).

## Dashboard

The dashboard shows two widgets:

- **Last Activity** — the 8 latest activity entries across all devices, each with its device and pet tags, and a **View all** button that opens the [Activities page](./activity-log#activity-pages-in-the-web-ui)
- **Pet Activity by Day** — per pet, per day, how many events of each type occurred over the last 3 days and how long they lasted; each day, pet and type opens the Activities page filtered to it, and device-level states such as `IDLE` or `WORKING` are left out

## Logs Page

The **Logs** page (System → Logs) is a viewer over the application logs in `storage/logs/`:

- Pick any log file from a dropdown (most recently modified first)
- Shows the last 300 lines, newest first, with a refresh button
- **Download** a log file
- **Clear** a file (empties it, the file is kept) or **Delete** it entirely

The per-device debug logs and `localkit_unknown_topics-<date>.log` appear in the same dropdown, so a device's traffic can be read without shell access to the container.

Logs are written **one file per day** and kept for `LOG_DAILY_DAYS` (default 14) days. This applies to the application log (`LOG_STACK=daily`), the unmatched-route log, and the per-device debug and unknown-topic logs.

## Services Page

The **Services** page (System → Services) lists the Localkit services — `localkit-listen`, `localkit-scheduler` and `localkit-homeassistant` — refreshes every five seconds and offers **Start**, **Stop** and **Restart** on each row. A **log** action opens the service's most recent output (the last 200 lines, refreshed every five seconds). See [Services](./homeassistant#enable) for the details.

## Configuration Page

The **Configuration** page (System → Configuration) holds the panel's own settings — integrations, devices, camera and storage — see [System Configuration](./configuration) for the details.

## Updates

Localkit checks twice a day for a newer Localkit release and for newer camera installers in the OTA repository, and announces them behind the **bell** in the top bar: one notification per version, with a **Show** link to the release or the installer page. Nothing is installed automatically. The check is configurable under **System → Configuration → Devices → Updates** (`LOCALKIT_UPDATE_CHECK`, default on), which also has a **Check now** action.

## Media Page

The **Media** page (System → Media) browses the object storage that camera devices upload to — see [Media & Object Storage](./media#media-page) for details.

## Unsupported Device Types

A device whose type Localkit has no implementation for is not rejected. Its sign-up, server info, device info and heartbeat are answered with the parts of the protocol that do not depend on the type, so the device stays on your server instead of going back to the PetKit cloud. It shows up in the device list as **Unknown Device (`<type>`)** with an **unknown device** badge.

What it cannot do is anything device-specific:

- **No actions** — none of the device card's buttons are offered.
- **No settings and no state parsing** — no configuration is pushed to it, and no MQTT message from it is interpreted.
- **No OTA** — the OTA section is hidden and the OTA check is not offered, because the firmware repository is indexed by device type.
- **Its IP address is only known once it connects.** The edit form shows an *Unsupported device* notice and a single **IP Address** field. Localkit fills it in from the broker's client list on the device's first connect; set it by hand if it stays empty.

Everything such a device publishes over MQTT is written to `storage/logs/localkit_unknown_topics-<date>.log` (one file per day) — the raw material for adding real support for the type. Only its status and error sensors are published to Home Assistant.

## Feeding Schedules

Feeding schedules are edited in each feeder's device form. A schedule is a set of groups; each group picks the **days of the week** and one or more **times**, and each time carries a portion amount. Dual-hopper feeders (Yumshare Dual) set an amount **per hopper** for each entry. Changes are sent to the device immediately when saved.
