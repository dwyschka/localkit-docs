---
title: "PETKIT Yumshare Solo (Gen 1) Without the Cloud"
description: "Run the PETKIT Yumshare Solo camera feeder locally with Localkit: feeding, live view with talk back, pet detection and Home Assistant, cloud-free."
---

# PETKIT Yumshare Solo (Gen 1)

![Petkit Yumshare Solo](../public/yumshare-solo.png)

The Petkit Yumshare Solo is an automatic pet feeder with a built-in camera. In addition to scheduled feeding, it provides live video streaming, motion detection, pet detection, and eating detection. Localkit exposes all these features as Home Assistant entities via MQTT.

::: tip Looking for the Gen 2?
This page covers the first generation (Ingenic). The AX620Q/Axera based second generation is documented on [Yumshare Solo (Gen 2)](./yumshare-solo2).
:::

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — the device does **not** have to be opened for this. Put it into pairing mode, pick it in the Bluetooth chooser and hand it your WiFi credentials, this server's address and its timezone. Once provisioning has succeeded, the device's built-in telnetd is running without you touching it, and the wizard offers to run the install script on the device, provided an install step has been configured.

To run it by hand instead, use the device shell over telnet (see [How to connect](#how-to-connect)):

```shell
wget -qO- http://tool.localkit.io/scripts/d4h/latest/install | sh
```

To remove Localkit again:

```shell
wget -qO- http://tool.localkit.io/scripts/d4h/1.0.0/uninstall | sh
```

Once the script has finished, the feeder restarts and telnet is enabled. You can then log in with the credentials listed under [How to connect](#how-to-connect).

## Supported Features

- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Camera control (enable/disable)
- ✅ Live stream (RTSP)
- ✅ Panel live view over WebRTC with MPEG-TS fallback and push-to-talk
- ✅ Motion detection
- ✅ Pet visit detection
- ✅ Eating detection
- ✅ Night vision
- ✅ Microphone
- ✅ Food level warning
- ✅ Editable calibration factor
- ✅ Desiccant tracking
- ✅ Volume control
- ✅ Sensitivity tuning
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|----------------|-------------|
| Feed | `action_feed` | Dispenses one portion of food immediately |
| Reset Desiccant | `action_reset_desiccant` | Restarts the desiccant countdown from today |

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `WORKING` |
| Error | `error` | — | Active error: `food_empty`, `door_closed`, or `null` |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Bowl | `bowl` | — | Current bowl status as a numeric code |
| Hertz | `hertz` | — | Camera frequency setting (50 or 60 Hz) |
| Detection Interval | `detect_interval` | s | Minimum seconds between detections |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the feeder |
| Next Desiccant Change in Days | `durability_in_days` | d | Days remaining until the desiccant packet should be replaced |
| Num Limit | `num_limit` | — | Firmware limit on the stored number of events |
| Selected Sound | `selected_sound` | — | Raw sound id chosen for voice prompts, `-1` when none |
| Service Status | `service_status` | — | Service status reported by the firmware |
| Stream URL | `stream_url` | — | The device's RTSP URL (see [Camera Stream](#camera-stream)) |
| Surplus Food Control | `surplus_control` | — | Whether scheduled feeds pause while the camera sees leftover food (`0` off, `1` on) |
| Surplus Food Standard | `surplus_standard` | — | How much leftover food counts as "enough": `1` Low, `2` Moderate, `3` Full |
| Type Code | `type_code` | — | Device type code reported by the firmware |

`num_limit`, `selected_sound`, `surplus_control`, `surplus_standard`, `type_code`, `service_status` and `hertz` are reported metadata; none of them can be written over MQTT. **Surplus Food Control** is edited on the device page instead — an on/off switch plus a Low/Moderate/Full level, the same three levels the PetKit app offers. Localkit turns them into the percentage the firmware compares the camera's leftover estimate against (`30`, `60` or `80`), because sending the app's raw `1` made the check skip every feed.

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant.

| Name | Technical Name | Category | Description |
|------|----------------|----------|-------------|
| Cloud Upload | `upload` | diagnostic | `on` while the device is allowed to upload recordings to the cloud |
| Feeding Photo | `feed_picture` | diagnostic | `on` when a photo is taken for each feeding |
| Auto Upgrade | `auto_upgrade` | diagnostic | `on` when the firmware may update itself automatically |
| Infrared | `infrared` | — | `on` while the infrared night vision is active |

`upload`, `feed_picture` and `auto_upgrade` are reported by the device and cannot be written over MQTT.

## Camera Stream

The camera feed can be pulled directly as an **RTSP** stream:

```text
rtsp://<device-ip>:8554/stream0
```

The same URL is published as the `stream_url` diagnostic sensor, so a dashboard can read it instead of hard-coding the address. It is derived from the device's IP and built from `config/camera.php` (port `8554`, path `stream0`), so it follows the device across DHCP leases. The stream can be used in any RTSP-capable client — for example go2rtc or VLC — or added to a Home Assistant dashboard as described in [Camera Streams](../overview/homeassistant#camera-streams).

In the panel live view (device edit page, Media section) the player tries **WebRTC** first when the camera runs raptor's `rwd` (`CAMERA_WEBRTC_PORT`, default `8555`) and falls back to ffmpeg remuxing RTSP into MPEG-TS. While WebRTC is playing, a **Hold to talk** button talks through the camera's speaker (the microphone is open only while it is held and needs an HTTPS page). The device card and the edit page header also offer an **Update** action that installs the latest Localkit installer for `d4h` over telnet. See [Live View](../overview/media#live-view) and [Updates](../overview/web-ui#updates).

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Refill Alarm | `food_warn` | Off | Sends a notification when the food hopper is running low |
| Child Lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Indicator Light | `light_mode` | Off | Turns the status LED on or off |
| Multi Config | `multi_config` | On | Firmware multi-config flag |
| Share Open | `share_open` | Off | Firmware share flag |
| Camera Switch | `camera` | On | Enables or disables the camera module |
| Microphone | `microphone` | On | Enables or disables the built-in microphone |
| Night Vision | `night` | On | Switches the camera to infrared night vision mode |
| Timestamp Display | `time_display` | On | Overlays the current time on the camera image |
| YUMSHARE Video/Photo Upload | `eat_video` | Off | Uploads the video/photo of a feeding to the cloud |
| Move Detection | `move_detection` | On | Enables motion-triggered detection |
| Pet Visit Detection | `pet_detection` | On | Enables AI-based pet recognition |
| Pet Eat Detection | `eat_detection` | On | Enables detection of eating behavior |
| Do Not Disturb | `tone_mode` | Off | Suppresses sounds during the quiet period |
| Voice for Food Dispensing | `sound_enable` | Off | Plays a voice prompt when food is dispensed |
| Voice Prompt | `system_sound_enable` | Off | Enables system voice guidance and status announcements |
| Pet Tracking | `smart_frame` | On | Highlights the pet in the camera view |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|---------------|---------|---------|-------------|
| Feed Amount | `amount` | 10, 15, 20, 25, 30, 35, 40, 45, 50 | 10 | Portion size per dispense in grams |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Calibration Factor | `factor` | 0–100 | 1 | 10 | Grams per portion. The feeder dispenses whole portions (`amount / factor`, rounded down) and reports each one as this many grams; `0` turns the conversion off, so amounts count portions. |
| Volume | `volume` | 0–9 | 1 | 4 | Speaker volume for voice prompts and dispense sounds |
| Move Sensitivity | `move_sensitivity` | 1–9 | 1 | 1 | Sensitivity of the motion detection (1 = least sensitive, 9 = most sensitive) |
| Pet Visit Sensitivity | `pet_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the pet recognition AI |
| Pet Eat Sensitivity | `eat_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the eating detection AI |
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant packet in days. Used to calculate the next change reminder. |

::: info Calibration Factor
The firmware stores `factor` unchecked: a feeding divides `amount` by it (integer division) into whole portions, and `real_amount` multiplies the portions back. Both steps are skipped when `factor` is `0`, so amounts are then counted in portions unchanged. Set it to your measured portion weight so the amounts shown in Home Assistant and the activity log read true. The device form edits the same value (0–100); the former read-only diagnostic sensor is replaced by this Number entity.
:::

## Activity Events

Movement, pet visits, eating and feeding are **not** binary sensors. Localkit publishes one **Event** entity per device — `history_event`, shown as *Activity* — and fires it with an `event_type` attribute. That is the entity to use in an automation trigger:

| Event type | Fires when |
|------------|------------|
| `eat_start` | A pet started eating from the bowl |
| `eat_over` | A pet stopped eating |
| `detect` | A pet was detected by the camera |
| `dispense` | Food was dispensed, whether manually or by a schedule. Extra attributes: `source` (`manual` / `remote` / `schedule`), `success`, `real_amount` |
| `error_start` / `error_over` | A device error started or cleared; the `error` attribute carries the code |

```yaml
automation:
  - alias: "Cat started eating"
    trigger:
      - trigger: state
        entity_id: event.yumshare_solo_activity
    condition:
      - condition: template
        value_template: "{{ trigger.to_state.attributes.event_type == 'eat_start' }}"
    action:
      - action: notify.mobile_app_phone
        data:
          message: "The cat is eating."
```

See [Activity Events](../overview/homeassistant#activity-events) for the shared event types and the [Activity Log](../overview/activity-log) for the recorded history.

## Feeding Schedules

The feeder supports time-based feeding schedules. Each schedule entry defines a time of day and a portion amount. Schedules are stored in dedicated schedule tables and processed by Localkit to trigger feed actions at the configured times. Every dispense — manual, from the app, or from the device's own schedule — is reported as a `dispense` activity event.

## Physical Access

::: info No soldering needed for a first install
Opening the device and soldering a serial connection **used to be** the only way to get a shell on the Yumshare Solo. With provisioning it no longer is: once a device is provisioned over Bluetooth (see [Installation](#installation)), its heartbeat answer carries the command that starts the built-in `telnetd`, and the install script can be run over the network like on every other model.

Serial access is still the fallback when that does not work — a device that never signs up, firmware too old to answer the heartbeat the way Localkit expects, or a device that was declouded by hand before Localkit knew about it.
:::

To access the device over serial:

1. Open the device casing to expose the PCB.
2. Connect an FTDI adapter to the serial pins.
3. Use a terminal to establish a serial connection and gain shell access.

### Soldering

![Main PCB of the Yumshare Solo](../public/yumshare-pcb.webp)

The main PCB is located behind the camera. The back piece of the camera needs to be unscrewed to access the board. The connector is not soldered, and the PCB is coated. You need to scratch the coating off, or remove it with acetone.

Once the cable is soldered, power on the feeder and wait until you are prompted for a password.

## How to connect

Once telnet is enabled, connect to the device over telnet:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
