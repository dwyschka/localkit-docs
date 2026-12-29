---
description: "Run the PETKIT Yumshare Dual camera feeder locally with Localkit: two hoppers, live view with talk back, pet detection and Home Assistant, cloudfree."
---

# Petkit Yumshare Dual (Gen 2)

The Petkit Yumshare Dual is an automatic pet feeder with **two food hoppers** and a built-in camera. Each feeding — manual or scheduled — can mix food from both hoppers independently. In addition to scheduled feeding, it provides live video streaming, motion detection, pet recognition, and eating detection. Localkit exposes all these features as Home Assistant entities via MQTT.

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — see [Bluetooth Provisioning](../overview/provisioning). The device does **not** need to be opened: provisioning hands it your WiFi credentials and this server's address over Bluetooth, and while it is being set up Localkit answers every heartbeat with a command that starts the device's built-in telnetd. When the run is finished, telnet is up and you reach the device shell with the credentials from [How to connect](#how-to-connect).

In that shell, run the install script for your model:

```shell
wget -qO- http://tool.localkit.io/scripts/d4sh2/latest/install | sh
```

To remove Localkit again:

```shell
wget -qO- http://tool.localkit.io/scripts/d4sh2/1.0.0/uninstall | sh
```

The script downloads all necessary files, places them in the correct directory, and patches the app-run script. Reboot the device afterwards to activate the changes.

## Supported Features

- ✅ Manual feed trigger with per-hopper amounts
- ✅ Home Assistant feed buttons for each hopper
- ✅ Feeding schedules with per-hopper amounts
- ✅ Per-hopper calibration factors
- ✅ Camera control (enable/disable)
- ✅ Live stream
- ✅ Panel live view over WebRTC with MPEG-TS fallback and push-to-talk
- ✅ Motion detection
- ✅ Pet visit detection with pet recognition (discern)
- ✅ Eating detection
- ✅ Night vision
- ✅ Microphone
- ✅ Food level warning
- ✅ Desiccant tracking
- ✅ Volume control
- ✅ Sensitivity tuning
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|-----------------|-------------|
| Feed | `action_feed` | Dispenses the configured amounts from both hoppers immediately |
| Feed Hopper 1 | `action_feed_hopper_1` | Dispenses the configured **Feed Amount Hopper 1** from hopper 1 only, leaving hopper 2 at `0` |
| Feed Hopper 2 | `action_feed_hopper_2` | Dispenses the configured **Feed Amount Hopper 2** from hopper 2 only, leaving hopper 1 at `0` |
| Reset Desiccant | `action_reset_desiccant` | Restarts the desiccant countdown from today |

::: info Feeding a single hopper
**Feed Hopper 1** and **Feed Hopper 2** read the same **Feed Amount Hopper 1** / **Feed Amount Hopper 2** number entities the **Feed** button uses, but send `0` for the other hopper. This lets you top up one hopper without dispensing the other. Both buttons publish on the device's `action/start` topic with the payloads `{"action": "feed_hopper_1"}` and `{"action": "feed_hopper_2"}`.
:::

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `WORKING` |
| Error | `error` | — | Active error: `food_empty`, `door_closed`, or `Ok` |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the feeder |
| Bowl | `bowl` | — | Current bowl status as a numeric code |
| Hertz | `hertz` | — | Camera frequency setting (50 or 60 Hz) |
| Surplus Food Control | `surplus_control` | — | Whether scheduled feeds pause while the camera sees leftover food (`0` off, `1` on) |
| Surplus Food Standard | `surplus_standard` | — | How much leftover food counts as "enough": `1` Low, `2` Moderate, `3` Full |
| Schedule Change Time | `c_time` | — | Last time the feeding schedule was changed |
| Logo CN | `logo_cn` | — | Firmware logo flag |
| Stream URL | `stream_url` | — | The device's RTSP URL (see [Camera Stream](#camera-stream)) |
| Next Desiccant Change in Days | `durability_in_days` | d | Days remaining until the desiccant packet should be replaced |

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Refill Alarm | `food_warn` | Off | Sends a notification when a hopper is running low |
| Child Lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Indicator Light | `light_mode` | On | Turns the status LED on or off |
| Camera Switch | `camera` | On | Enables or disables the camera module |
| Microphone | `microphone` | On | Enables or disables the built-in microphone |
| Night Vision | `night` | On | Switches the camera to infrared night vision mode |
| Timestamp Display | `timeDisplay` | On | Overlays the current time on the camera image |
| Move Detection | `move_detection` | Off | Enables motion-triggered detection and alerts |
| Pet Visit Detection | `pet_detection` | On | Enables AI-based pet recognition |
| Pet Eat Detection | `eat_detection` | On | Enables detection of eating behavior |
| Do Not Disturb | `tone_mode` | Off | Suppresses sounds during the quiet period |
| Voice for Food Dispensing | `sound_enable` | Off | Plays a voice prompt when food is dispensed |
| Voice Prompt | `system_sound_enable` | On | Enables system voice guidance and status announcements |
| Feed Completion Sound | `feed_sound` | On | Plays a sound when a feeding finishes |
| Pet Tracking | `smart_frame` | On | Automatically frames and follows the pet in the camera view |
| Feeding Photo | `feed_picture` | On | Captures a photo when food is dispensed |
| Share Open | `share_open` | Off | Firmware share flag |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Feed Amount Hopper 1 | `amount1` | 0–50 | 1 | 1 | Portion size per dispense from hopper 1 |
| Feed Amount Hopper 2 | `amount2` | 0–50 | 1 | 1 | Portion size per dispense from hopper 2 |
| Hopper 1 Calibration Factor | `factor1` | 0–100 | 1 | 1 | Grams per portion for hopper 1. The feeder dispenses whole portions (`amount / factor1`, rounded down) and reports each one as this many grams; `0` turns the conversion off, so amounts count portions. |
| Hopper 2 Calibration Factor | `factor2` | 0–100 | 1 | 1 | Grams per portion for hopper 2. The feeder dispenses whole portions (`amount / factor2`, rounded down) and reports each one as this many grams; `0` turns the conversion off, so amounts count portions. |
| Move Sensitivity | `move_sensitivity` | 1–9 | 1 | 1 | Sensitivity of the motion detection |
| Pet Visit Sensitivity | `pet_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the pet recognition AI |
| Pet Eat Sensitivity | `eat_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the eating detection AI |
| Detection Interval | `detect_interval` | 0–300 | 1 | 0 | Minimum seconds between detections |
| Volume | `volume` | 0–9 | 1 | 3 | Speaker volume for voice prompts |
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant packet in days |

## Camera Stream

The camera feed can be pulled directly as an **RTSP** stream:

```text
rtsp://<device-ip>:8554/stream0
```

The same URL is published as the `stream_url` diagnostic sensor, so a dashboard can read it instead of hard-coding the address. It is derived from the device's IP and built from `config/camera.php` (port `8554`, path `stream0`), so it follows the device across DHCP leases.

In the panel live view (device edit page, Media section) the player tries **WebRTC** first when the camera runs raptor's `rwd` (`CAMERA_WEBRTC_PORT`, default `8555`) and falls back to ffmpeg remuxing RTSP into MPEG-TS. While WebRTC is playing, a **Hold to talk** button talks through the camera's speaker (the microphone is open only while it is held and needs an HTTPS page). The device card and the edit page header also offer an **Update** action that installs the latest Localkit installer for `d4sh2` over telnet. See [Live View](../overview/media#live-view) and [Updates](../overview/web-ui#updates).

## Feeding Schedules

The feeder supports time-based feeding schedules. Each schedule entry defines a time of day and a **per-hopper portion amount** (`Hopper 1` and `Hopper 2`), so you can mix food from both hoppers at any feeding time. Schedules are stored in dedicated schedule tables and processed by Localkit to trigger feed actions at the configured times.

A feeding triggered by the device's own schedule reports only a `feed_over` event — Localkit records the activity from that event, including the dispensed amounts.

::: info Event replies
The feeder repeats `feed_start` and `feed_over` until it receives the matching `_reply` message. The broker only forwards topics a device subscribes to, so Localkit subscribes to the `_reply` topic of every state topic as well; the feeder gets its acknowledgement and stops resending the report.
:::

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
