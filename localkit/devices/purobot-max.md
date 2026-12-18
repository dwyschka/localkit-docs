# Petkit Purobot Max

The Petkit Purobot Max is a self-cleaning litter box with a built-in camera, an **N50 purifying-liquid spray module**, and an **N60 deodorizer cartridge**. Localkit exposes its settings, state, and control actions as Home Assistant entities via MQTT.

::: info No live stream, no snapshots
The T5 camera is cloud/P2P based. Its firmware has no RTSP server, so Localkit publishes neither a stream nor a snapshot — only the camera *settings* are available. See [Known limitations](#known-limitations).
:::

::: info Not the Crystal
The Purobot Max is a different device from the Purobot Crystal (T7) and the Purobot Ultra (T6). It has the N50 spray module, no waste-bag/NFC mechanism, and no sealing door. Some settings also accept different values than the other litter boxes — see [Select Controls](#select-controls).
:::

::: info Device type
The PetKit app calls this model the T5 and uses device type `21` for it; the Purobot Ultra is `27`. The device-side controller binary Localkit talks to is called `ctrl_t5`, and where this page says the firmware has no setter for a key, `ctrl_t5` is the source.
:::

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — the device does **not** have to be opened for this. The Purobot Max is declouded over telnet, like the other Ingenic/embedded Linux models: put it into pairing mode, pick it in the Bluetooth chooser and hand it your WiFi credentials, this server's address and its timezone. Once provisioning has succeeded, the device's built-in telnetd is running without you touching it, and you reach the device shell with the credentials from [How to connect](#how-to-connect). The wizard also offers to run the install script on the device, provided an install step has been configured.

In that shell, run the Localkit install script for the T5. The scripts are published per model from the Localkit tool host as `/scripts/<model>/<version>/install`, where `<model>` is the device's model code — `t7` for the Crystal, `w7h` for the Eversweet Ultra, and so on. The Purobot Max's model code is `t5`. Use the script version the Provisioning console prints; that output is authoritative over any version number written down elsewhere.

The script downloads all necessary files, places them in the correct directory, and patches the app-run script. Reboot the device afterwards to activate the changes.

::: info Uninstall
Every install script has a matching uninstall script at the same path with `uninstall` instead of `install`, which removes the files again and restores the original app-run script.
:::

## Supported Features

- ✅ Automatic and manual cleaning cycles
- ✅ Pause, resume, and terminate a running cycle
- ✅ Litter dumping, smoothing, recovering, and calibration
- ✅ Maintenance mode
- ✅ N50 purifying-liquid spray module (auto, deep, scheduled)
- ✅ N60 deodorizer cartridge tracking
- ✅ Light unit (start/stop) and its `lightning` state
- ✅ Litter weight, fill level, and usage monitoring
- ✅ Kitten protection mode
- ✅ Delayed cleaning and cleaning interval configuration
- ✅ Waste covering and litter saving
- ✅ Camera and microphone control, night vision, timestamp overlay, camera light
- ✅ Camera working-time windows
- ✅ Motion, pet appearance, and toilet-use detection with sensitivity
- ✅ pH detection
- ✅ Screen and toilet light, cleaning light assist
- ✅ Speech settings (volume, sound, voice prompts, do-not-disturb)
- ✅ Child lock and OK button
- ✅ Power on / power off
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|-----------------|-------------|
| Reset N50 | `action_reset_n50` | Restarts the N50 change countdown from today |
| Reset N60 | `action_reset_n60` | Restarts the N60 change countdown from today |
| Power On | `action_power_on` | Powers the device on |
| Power Off | `action_power_off` | Powers the device off |

::: warning Consumable resets are local reminders
The N50 and N60 counters are Localkit bookkeeping. The device's own counters are reset by the PetKit cloud, not over MQTT, so **Reset N50** / **Reset N60** only restart the countdown shown here.
:::

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `CLEANING`, `MAINTENANCE`, `IN USE` |
| Error | `error` | — | Active error, or `Ok` when there is none |
| IP Address | `ip_address` | — | The device's local IP address, from its own state report or from the broker |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the litter box |
| Litter Weight | `litter_weight` | g | Current weight of the litter |
| Litter Percentage | `litter_percent` | — | Litter fill level (0–100) |
| Used Times | `used_times` | — | Number of visits counted by the device |
| Spray Counter | `spray_days` | — | Raw deodorizing counter reported by the firmware |
| Next N50 Change in Days | `n50_durability_in_days` | d | Days remaining until the N50 liquid should be replaced |
| Next N60 Change in Days | `n60_durability_in_days` | d | Days remaining until the N60 cartridge should be replaced |
| Type Code | `type_code` | — | Device type code reported by the firmware |
| Service Status | `service_status` | — | Service status reported by the firmware |
| Hertz | `hertz` | — | Camera frequency setting |

`type_code`, `service_status`, and `hertz` are reported metadata; `ctrl_t5` has no setter for any of them.

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Device Class | Description |
|------|-----------------|--------------|-------------|
| Light | `lightning` | light | `true` while the light unit is running |
| Share Open | `share_open` | — | Firmware share flag |
| Multi Config | `multi_config` | — | Firmware multi-config flag |
| Auto Upgrade | `auto_upgrade` | — | Firmware auto-upgrade flag |

`share_open`, `multi_config`, and `auto_upgrade` are reported by the device and cannot be written over MQTT.

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Auto Cleaning | `auto_work` | On | Starts a cleaning cycle after the pet leaves |
| Scheduled Cleaning Enabled | `fixed_time_clear` | Off | Enables the cloud-managed cleaning schedule |
| Avoid Repeated Cleaning | `avoid_repeat` | On | Skips cleaning if the litter was barely disturbed |
| Disable Auto Cleaning For Light Weight | `underweight` | Off | Skips auto cleaning below **Minimum Weight** |
| Kitten Protection | `kitten` | Off | Disables auto and periodic cleaning while a kitten uses the box |
| Deep Cleaning | `deep_clean` | Off | Runs an additional, longer cleaning pass |
| Waste Covering | `bury` | Off | Covers waste with litter before the cycle |
| Tumbling | `tumbling` | Off | Tumbling motor routine |
| Litter Saving | `sand_saving` | Off | Adjusts the cycle when clumps are relatively large |
| Toilet Light | `toilet_light` | Off | Illuminates the box during toilet visits (active period in the Web UI) |
| Do Not Disturb (Cleaning) | `disturb_mode` | Off | Suppresses cleaning during the configured quiet period |
| Auto Deodorizing | `auto_spray` | On | Sprays after the pet uses the box or before cleaning |
| Deep Deodorizing | `deep_spray` | Off | Sprays twice consecutively each time |
| Scheduled Deodorizing Enabled | `fixed_time_spray` | Off | Enables the cloud-managed deodorizing schedule |
| Light Assist for Cleaning | `light_assist` | On | Illuminates the box during cleaning |
| Set Screen Display | `light_mode` | On | Screen / indicator light |
| Camera Switch | `camera` | On | Enables the camera module (settings only — no stream) |
| Microphone | `microphone` | On | Enables the camera microphone |
| Night Vision | `night` | On | Infrared night vision in dark environments |
| Timestamp Overlay | `time_display` | Off | Burns the current time into the video |
| Camera Light | `camera_light` | Off | Camera indicator light |
| Pet Appearance Detection | `pet_detection` | On | Detects a pet at the litter box |
| Pet Tracking | `pet_tracking` | On | Tracks a detected pet |
| Move Tracking | `move_tracking` | On | Enables motion tracking (the T5 calls it tracking, not detection) |
| Toilet Use Detection | `toilet_detection` | On | Detects toilet use |
| pH Detection | `ph_detection` | On | Enables urine pH detection |
| AI Voice Messages | `voice` | Off | AI voice messages from the device |
| Sound | `sound_enable` | On | Enables device sounds |
| System Voice Announcements | `system_sound_enable` | On | Enables spoken system announcements |
| Voice Prompts Do Not Disturb | `tone_mode` | Off | Suppresses voice prompts during the configured quiet period |
| Child Lock | `manual_lock` | Off | Disables the device buttons during standby |
| OK Button | `click_ok_enable` | On | Enables the physical OK button |
| Upload Videos | `upload` | On | Cloud video upload |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Detection Interval | `detect_interval` | 0–3600 | 1 | 0 | Minimum seconds between detections (unit: s) |
| Minimum Weight | `lightest` | 0–10000 | 1 | 0 | Weight in grams below which auto cleaning is skipped when **Disable Auto Cleaning For Light Weight** is on |
| Selected Sound | `selected_sound` | -1–100 | 1 | -1 | Raw sound id; `-1` means none. The list of sounds comes from the PetKit app |
| N50 Durability (days) | `n50_durability` | 0–90 | 1 | 30 | Expected lifespan of the N50 liquid, used to compute the next change date |
| N60 Durability (days) | `n60_durability` | 0–90 | 1 | 45 | Expected lifespan of the N60 cartridge, used to compute the next change date |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|-----------------|---------|---------|-------------|
| Time Interval Of Each Cleaning | `auto_interval_min` | `0`, `300`, `600`, `900`, `1800`, `2700`, `3600`, `4500`, `5400`, `6300`, `7200` | 0 | Minimum time between cleaning cycles, in seconds |
| Delayed Cleaning | `still_time` | `0`, `30`, `60`, `300`, `600`, `900`, `1200`, `1800`, `2400`, `3000`, `3600` | 0 | Wait time after a visit before cleaning starts, in seconds |
| Litter Type | `sand_type` | Not set (0), Bentonite / Ore (1), Tofu (2), Mixed (3) | 0 | Adjusts sensor thresholds and cycle behavior |
| Weight Unit | `unit` | Kilogram (0), Pound (1) | 0 | Weight display unit |
| Volume | `volume` | `1`–`9` | 7 | Speaker volume |
| Move Sensitivity | `move_sensitivity` | `0`–`9` | 0 | Sensitivity of motion tracking |
| Pet Sensitivity | `pet_sensitivity` | `0`–`9` | 0 | Sensitivity of pet detection |

::: warning Only `auto_interval_min` is T5-specific
`still_time` uses the shared Delayed Cleaning list (`DelayedCleaningOptions::VALUES`), identical to the Pura Max, the Purobot Crystal and the Purobot Ultra. `auto_interval_min` is a different firmware setting and keeps the Purobot Max's own values — do not carry those over to the other litter boxes.

Both lists are in **seconds**, including `auto_interval_min`: the firmware reads that key as seconds even though its name says "min".
:::

## Actions in the Web UI

Besides the four buttons above, the device page offers the T5's own work modes. They are not Home Assistant entities, and each is only shown while it makes sense — a start action needs an idle device, Stop Maintenance needs maintenance, and so on.

| Action label | Work code | Available when |
|--------------|-----------|----------------|
| Start Cleaning | 0 | The device is idle |
| Dump Litter | 1 | The device is idle |
| Start Odour | 2 | The device is idle |
| Recover | 3 | The device is idle |
| Smooth Litter | 4 | The device is idle |
| Calibrate Litter | 6 | The device is idle |
| Start Maintenance | 9 | The device is idle |
| Stop Maintenance | 9 | Maintenance is running |
| Start Lightning | 7 | The light is off |
| Stop Lightning | 7 | The light is on |
| Pause / Continue / Terminate | running work mode | A cycle or maintenance is running |

Pause, continue, and terminate echo the code of the cycle that is currently running, which is how `ctrl_t5` expects them. *Calibrate Litter* asks for confirmation before it starts the litter-weight calibration. *Reset State* clears the stored work mode and light state if a cycle got stuck; *Reset Error* clears the error sensor whenever there is one to clear.

## Settings without Home Assistant entities

These exist in the Localkit device page but are not published to Home Assistant, because they are period windows or plain metadata rather than single values.

| Setting | Key | Section |
|---------|-----|---------|
| Camera working time | `cameraMultiRange` | Camera Settings |
| Detection period | `detectMultiRange` | Intelligent Detection |
| Toilet light active period | `lightMultiRange` | Light Setting |
| Do Not Disturb period (cleaning) | `distrubMultiRange` | Set Clean |
| Voice prompts Do Not Disturb period | `toneMultiRange` | Speech Settings |
| Device language | `language` | Device |
| Keep manual IP | `ipAddressOverride` | Network |
| Uninterrupted rotation | `downpos` | Device |
| Cleaning / deodorizing schedule | `schedule` | read-only |

Each period is edited as one or more from/till minute pairs. `distrubMultiRange` keeps the firmware's spelling of `distrub`; the wire key is not `disturb`.

## Known limitations

- **No camera stream and no snapshots.** The T5 camera is cloud/P2P based. Its firmware ships a local HTTP-FLV server but no RTSP server, so `camera`, `microphone`, `night`, `time_display`, `camera_light`, and the camera working-time window are everything that is exposed. There is no `stream`, no `last_snapshot`, and no recording trigger.
- **N50/N60 resets are reminders only.** See the warning under [Actions](#actions-buttons).
- **Scheduled cleaning and deodorizing are enable toggles only.** `fixed_time_clear` and `fixed_time_spray` switch the cloud-managed schedules on and off. The schedule rows themselves are not editable in Localkit, and Localkit answers the device's schedule request with an empty list so an unconfigured schedule cannot start cycles.
- **Uninterrupted rotation is unverified.** The field (`downpos`) is accepted by the firmware, but the meaning of its values is not documented, and the T5 app hides that row. The toggle is available in the Localkit Web UI only, with no Home Assistant entity.
- **`stopTime` and `softMode` are not modelled.** Both names appear in the firmware's device info and in payloads the app sends, but `ctrl_t5` has no setter for them, so they are neither exposed nor documented as settings.
- **No waste bag and no sealing door.** The T5 has no bag/NFC mechanism (`ctrl_t5`'s trash-bag authentication handler is an empty stub), so there is no *Pack Waste Bag* or *Toggle Door* action, unlike the Purobot Ultra (T6).
- **The selected sound needs the app's sound list.** `selected_sound` accepts a raw sound id; the names are provided by the PetKit app, not by Localkit.

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
