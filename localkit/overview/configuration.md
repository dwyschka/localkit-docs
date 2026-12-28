---
title: "System Configuration in the Panel"
description: "Configure Localkit in the web panel: Home Assistant, device defaults, camera and recording storage \u2014 no .env editing, no restart."
---

# System Configuration

Localkit is configured in the Web UI under **System → Configuration**, in four tabs: **Integrations**, **Devices**, **Camera** and **Storage**.

Every section has its own **Save** button, so one section is validated and stored on its own — an error in another tab does not block it. A value saved in the panel overrides the matching `.env` variable; a section that has never been saved keeps the `.env` value as its default. Secrets are stored encrypted and are never sent back to the browser: leaving a password field empty keeps the stored one.

![System → Configuration, Integrations tab](/localkit-configuration.png)

## Integrations

The **Home Assistant** section holds the broker connection — host, port, username, password, client ID, discovery prefix, and the TLS switches. It is described on the [Home Assistant](./homeassistant#configuration) page. **Save** stores the section and starts, restarts or stops the `localkit-homeassistant` service to match; **Test connection** opens one connection to the broker and reports the result.

## Devices

The **Devices** tab overrides the settings devices are provisioned and driven with:

| Section | Field | `.env` variable | Purpose |
|---|---|---|---|
| Server address | Server URL | `PETKIT_PROVISION_SERVER` | Whole URL devices are told to call, including `/6/`. Wins over the LAN address. |
| Server address | LAN address of this host | `PETKIT_LOCAL_IP` | Host name or IP, wrapped in `http://<ip>/6/`. |
| Bluetooth setup | WiFi name (SSID) / WiFi password | `LOCALKIT_PROVISIONING_WIFI_SSID` / `LOCALKIT_PROVISIONING_WIFI_PASSWORD` | Network the Bluetooth provisioning form opens with. 2.4 GHz only. The password is stored encrypted. |
| Telnet | Username / Password | `DEVICE_TELNET_USERNAME` / `DEVICE_TELNET_PASSWORD` | Login for the devices' built-in telnet, used by **Reboot (Telnet)** and the provisioning wizard's telnet steps. |
| Firmware | OTA repository | `OTA_REPOSITORY` | URL of the firmware repository. Default `https://tool.localkit.io`. |
| Firmware | Download firmware through Localkit | `LOCALKIT_FIRMWARE_PROXY` | Lets devices without internet access fetch firmware through Localkit. |
| Updates | Look for updates twice a day | `LOCALKIT_UPDATE_CHECK` | Looks for new versions of Localkit (latest GitHub release) and of the camera installers (`scripts.json` in the OTA repository) twice a day and announces them behind the **bell** in the panel. Nothing is installed. The section also has a **Check now** action. |

A device that has never been told otherwise uses PetKit's own European API (`http://api-eu.petkt.com/6/`) when neither server address is set — the same resolution described under [Bluetooth Provisioning](./provisioning#environment-variables).

## Camera

| Section | Field | `.env` variable | Default | Purpose |
|---|---|---|---|---|
| Live view | Play audio | `CAMERA_LIVE_AUDIO` | on | Offer the device audio in the live view. It is fetched once the viewer unmutes, re-encoded to AAC for the browser. |
| Live view | Maximum duration | `CAMERA_LIVE_MAX_DURATION` | `3600` s | Hard cap on one live viewer. |
| Thumbnails | Refresh after | `CAMERA_THUMBNAIL_TTL` | `60` s | Seconds between two stored thumbnails of a camera. |
| Thumbnails | Timeout | `CAMERA_THUMBNAIL_TIMEOUT` | `10` s | ffmpeg timeout for one thumbnail. |

The remaining camera values (`CAMERA_RTSP_*`, `CAMERA_WEBRTC_*`, `FFMPEG_BINARY`) stay in `config/camera.php` / `.env` — see [Media & Object Storage](./media#camera-configuration). The live view itself (WebRTC with MPEG-TS fallback, push-to-talk) is described under [Live View](./media#live-view).

## Storage

The **Storage** tab covers the recordings cameras upload — see [Media & Object Storage](./media).

| Section | Field | `.env` variable | Purpose |
|---|---|---|---|
| Recordings | Let devices upload recordings | `LOCALKIT_STORAGE_ENABLE` | Answer camera upload requests. When off, the storage routes answer 404. |
| Recordings | Address devices upload to | `LOCALKIT_STORAGE_ENDPOINT` | Base URL the camera reaches Localkit on. Leave empty to use the address from the **Devices** tab. |
| Recordings | Decrypt after upload | `LOCALKIT_STORAGE_DECRYPT_ON_UPLOAD` | Decrypt uploaded media in place. |
| Filesystem | Keep recordings in | `LOCALKIT_STORAGE_DISK` | **Local folder** (`storage/app/recordings`) or **S3-compatible storage**. Switching does not move existing recordings. |
| Filesystem | Endpoint, Region, Bucket, Path-style addresses, Access key, Secret key | `LOCALKIT_S3_*` | The S3 backend; shown for **S3-compatible storage** only. Leave the endpoint empty for Amazon S3. |
| Retention | Activity log / Recordings | `LOCALKIT_ACTIVITY_RETENTION_DAYS` / `LOCALKIT_MEDIA_RETENTION_DAYS` | Days kept before the daily cleanup removes old entries and files. |

**Test storage** writes, reads back and deletes a test file before the section is saved; if that fails the section is not stored, so Localkit never switches to a storage that does not work.

::: info Local folder
The local disk is at `storage/app/recordings`. Mount a volume or a network share there, or the recordings are lost when the container is recreated. The folder is deliberately fixed: devices write to it without a login and the Media page can wipe it.
:::

::: warning Retention runs now
The daily cleanup is driven by the `localkit-scheduler` service. It removes activity entries and recordings once they are older than the configured days, so check the retention values before lowering them.
:::
