---
title: "PETKIT Purobot Crystal Without the Cloud"
description: "Run the PETKIT Purobot Crystal litter box locally with Localkit: camera, live view, health data and Home Assistant entities, without the cloud."
---

# PETKIT Purobot Crystal

The Petkit Purobot Crystal is a self-cleaning litter box for **crystal litter** with a built-in camera, a deodorizing spray unit, and health monitoring features. Localkit exposes its full feature set as Home Assistant entities via MQTT.

::: info No speaker
The device has no speaker — voice and volume settings exist in the firmware but are not exposed.
:::

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — see [Bluetooth Provisioning](../overview/provisioning). The device does **not** need to be opened: provisioning hands it your WiFi credentials and this server's address over Bluetooth, and while it is being set up Localkit answers every heartbeat with a command that starts the device's built-in telnetd. When the run is finished, telnet is up and you reach the device shell with the credentials from [How to connect](#how-to-connect).

In that shell, run the install script for your model:

```shell
wget -qO- http://tool.localkit.io/scripts/t7/latest/install | sh
```

To remove Localkit again:

```shell
wget -qO- http://tool.localkit.io/scripts/t7/1.0.0/uninstall | sh
```

The script downloads all necessary files, places them in the correct directory, and patches the app-run script. Reboot the device afterwards to activate the changes.

## Supported Features

- ✅ Automatic and manual cleaning cycles
- ✅ Deodorizing spray (auto, deep, manual)
- ✅ Lightning (UV) cleaning
- ✅ Litter leveling
- ✅ N60 deodorant crystal and cardboard tray consumable tracking
- ✅ Kitten protection mode
- ✅ Delayed cleaning and cleaning interval configuration
- ✅ Camera control (enable/disable), live view over WebRTC with MPEG-TS fallback
- ✅ Pet visit detection
- ✅ Health monitoring (urine pH detection, occult blood detection, loose stool recognition)
- ✅ Toilet video recording
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|-----------------|-------------|
| Start Cleaning | `action_cleaning_start` | Starts a cleaning cycle (only available when the device is idle) |
| Deodorize | `action_deodorize` | Triggers the deodorizing spray |
| Level | `action_level` | Levels the litter |
| Start Lightning | `action_start_lightning` | Starts the lightning (UV) unit |
| Stop Lightning | `action_stop_lightning` | Stops the lightning (UV) unit |
| Reset N60 | `action_reset_n60` | Resets the N60 deodorant crystal counter after replacement |
| Reset Cardboard | `action_reset_cardboard` | Resets the cardboard tray counter after replacement |

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `CLEANING` |
| Error | `error` | — | Active error (e.g. `door_closed`) or `Ok` |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Last Used By | `last_used_by` | — | Pet detected at the litter box, if known |
| Hertz | `hertz` | — | Camera frequency setting |
| Scheduled Cleaning | `fixed_time_clear` | — | Scheduled cleaning state |
| Next N60 Change in Days | `n60_durability_in_days` | d | Days remaining until the N60 crystal should be replaced |
| Next Cardboard Change in Days | `cardboard_durability_in_days` | d | Days remaining until the cardboard tray should be replaced |
| Litter Tray Standard Days Max | `sand_tray_standard_day_max` | — | Read-only companion value the firmware reports next to the litter replacement cycle. The writable setting is the `sand_tray_standard_day` number, not this sensor |
| Service Status | `service_status` | — | Service status reported by the firmware |
| Stream URL | `stream_url` | — | The device's RTSP URL (see [Camera Stream](#camera-stream)) |
| Type Code | `type_code` | — | Device type code reported by the firmware |

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Device Class | Description |
|------|-----------------|--------------|-------------|
| Light | `lightning` | light | `true` while the lightning (UV) unit is running |
| Share Open | `share_open` | — | Firmware share flag |
| Multi Config | `multi_config` | — | Firmware multi-config flag |
| Auto Upgrade | `auto_upgrade` | — | Firmware auto-upgrade flag |

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Auto Cleaning | `auto_work` | On | Enables automatic cleaning after each toilet visit |
| Avoid Repeated Cleaning | `avoid_repeat` | On | Skips cleaning if the litter was barely disturbed |
| Kitten Protection | `kitten` | Off | Prevents cleaning while a kitten is inside |
| Tumbling | `tumbling` | Off | Tumbling action during cleaning |
| Camera Switch | `camera` | On | Enables or disables the camera module |
| Microphone | `microphone` | On | Enables or disables the built-in microphone |
| Night Vision | `night` | On | Switches the camera to infrared night vision mode |
| Timestamp Display | `time_display` | On | Overlays the current time on the camera image |
| Camera Light | `camera_light` | On | Camera indicator light |
| Microphone Indicator Light | `microlight` | On | Microphone indicator light |
| Indicator Light | `wifi_light_assist` | On | Status indicator light |
| Light Assist for Cleaning | `light_assist` | On | Illuminates the box during cleaning |
| Light Assist for Toileting | `toilet_light_assist` | On | Illuminates the box during toilet visits |
| Child Lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Auto Deodorizing | `auto_spray` | On | Sprays automatically after toilet visits |
| Deep Deodorizing | `deep_spray` | On | More thorough deodorizing cycle |
| Urine pH Detection | `urine` | On | Detects the urine pH of the litter |
| Occult Blood Detection | `occult` | Off | Detects occult blood in the litter |
| Loose Stool Recognition | `soft_mode` | Off | Recognizes loose stool consistency |
| Soft Mode Clean | `soft_mode_clean` | Off | Adjusts the cleaning behavior for soft stool |
| Toilet Video Recording | `toilet_detection` | On | Records video of toilet visits |
| Move Detection | `move_detection` | Off | Enables motion detection |
| Pet Appearance Detection | `pet_detection` | On | Enables pet detection at the litter box |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Litter Replacement Cycle | `sand_tray_standard_day` | 0–90 | 1 | 45 | Days after which the crystal litter should be replaced |
| Minimum Weight | `lightest` | 0–10000 | 1 | 0 | Pet weight in grams below which automatic cleaning is skipped |
| N60 Durability | `n60_durability` | 0–90 | 1 | 45 | Expected lifespan of the N60 crystal in days |
| Cardboard Durability | `cardboard_durability` | 0–90 | 1 | 45 | Expected lifespan of the cardboard tray in days |
| Move Sensitivity | `move_sensitivity` | 0–9 | 1 | 0 | Sensitivity of the motion detection |
| Pet Appearance Sensitivity | `pet_sensitivity` | 0–9 | 1 | 0 | Sensitivity of the pet detection |
| Detection Interval | `detect_interval` | 0–300 | 1 | 0 | Minimum seconds between detections |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options (seconds) | Default | Description |
|------|-----------------|-------------------|---------|-------------|
| Time Interval Of Each Cleaning | `auto_interval_min` | 0, 30, 60, 300, 600, 900, 1800, 3600 | 0 | How often a cleaning cycle runs |
| Delayed Cleaning | `still_time` | 0, 30, 60, 300, 600, 900, 1200, 1800, 2400, 3000, 3600 | 1200 | Wait time after a visit before cleaning starts |

Both lists are in seconds and come from the shared option classes (`CleaningIntervalOptions` for `auto_interval_min`, `DelayedCleaningOptions` for `still_time`), so they match the panel dropdowns. `sand_tray_standard_day` is the writable setting; `sand_tray_standard_day_max` is a separate, read-only sensor and not a second value for it.

## Period settings

The period windows (`cameraMultiRange`, `detectMultiRange`, `lightMultiRange`, `toneMultiRange`, `distrubMultiRange`, `lightAssistMultiRange`, `toiletLightAssistMultiRange`, `wifiLightAssistMultiRange`) are stored in the device configuration and are not exposed as Home Assistant entities. The device's multi-config reply uses the saved `cameraMultiRange`, `detectMultiRange`, `lightMultiRange` and `toneMultiRange` values — and sends the saved camera range under `cameraMultiNew` as well — instead of fixed full-day windows. They are not editable in the Crystal form yet; use the PetKit app if you need to change them.

## Camera Stream

The camera feed can be pulled directly as an **RTSP** stream:

```text
rtsp://<device-ip>:8554/stream0
```

The same URL is published as the `stream_url` diagnostic sensor, so a dashboard can read it instead of hard-coding the address. It is derived from the device's IP and built from `config/camera.php` (port `8554`, path `stream0`), so it follows the device across DHCP leases.

In the panel live view (device edit page, Media section) the player tries **WebRTC** first when the camera runs raptor's `rwd` (`CAMERA_WEBRTC_PORT`, default `8555`) and falls back to ffmpeg remuxing RTSP into MPEG-TS. The device card and the edit page header also offer an **Update** action that installs the latest Localkit installer for `t7` over telnet. The Crystal has no loudspeaker, so the live view has no talk button. See [Live View](../overview/media#live-view) and [Updates](../overview/web-ui#updates).

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
