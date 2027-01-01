---
title: "PETKIT Pura Max Without the Cloud"
description: "Run the PETKIT Pura Max litter box locally with Localkit: cleaning, deodorizing, OTA and Home Assistant entities, without the cloud."
---

# PETKIT Pura Max

![Petkit Pura Max](../public/petkit-pura-max.webp)

::: info ESP32 Device
The Pura Max runs on an ESP32 chip and supports firmware updates over the air (OTA).
:::

The Petkit Pura Max is an automatic self-cleaning litter box. Localkit exposes its full feature set as Home Assistant entities via MQTT.

## Installation

This model needs no telnet access and no install script — its firmware is updated over the air (OTA).

Its WiFi credentials and the address of this Localkit server can be handed to it directly with **[Bluetooth Provisioning](../overview/provisioning)**, straight from the panel: no PetKit app, no cloud account and no DNS redirect. After the device has joined, Localkit answers its sign-up and the device appears in the device list.

Localkit's modified firmware is installed afterwards over the air — see [How to Flash Modified Firmware](#how-to-flash-modified-firmware).

## Supported Features

- ✅ Auto cleaning cycle
- ✅ Manual cleaning control
- ✅ Maintenance mode
- ✅ K3 odor spray integration
- ✅ Litter monitoring (weight, fill level, usage count)
- ✅ N50 deodorizer filter tracking
- ✅ Do-not-disturb scheduling
- ✅ Kitten protection mode
- ✅ Error reporting
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|----------------|-------------|
| Cleaning Start | `action_cleaning_start` | Starts a cleaning cycle (only available while the device is idle) |
| Dump Litter | `action_dump_litter` | Empties the litter drawer (only available while the device is idle) |
| Maintenance Start | `action_maintenance_start` | Enters maintenance mode, drum stays open (only while idle) |
| Maintenance Stop | `action_maintenance_stop` | Exits maintenance mode (only while maintenance is running) |
| Odour Start | `action_odour_start` | Activates the built-in deodorizer (only while idle) |
| Lightning Start | `action_lightning_start` | Triggers the K3 spray device (only while the light is off) |
| Lightning Stop | `action_lightning_stop` | Stops the K3 spray device (only while the light is on) |
| Reset N50 | `action_reset_n50` | Resets the N50 filter usage counter |

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `WORKING`, `CLEANING`, `MAINTENANCE`, `PET_IN` |
| Error | `error` | — | Active error message, `Ok` when no error |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the litter box |
| Litter Weight | `litter_weight` | g | Current weight of litter in grams |
| Litter Percentage | `litter_percent` | — | How full the litter box is (0–100) |
| Used Times | `used_times` | — | Total number of uses since last reset |
| Next N50 Change in Days | `durabilityInDays` | d | Days remaining until the N50 deodorizer filter should be replaced |
| Scheduled Cleaning | `fixed_time_clear` | — | State of the cloud-managed cleaning schedule |
| Type Code | `type_code` | — | Device type code reported by the firmware |

::: info Where the IP address comes from
The Pura Max firmware never reports its own address, so Localkit learns it from the MQTT broker: the broker publishes the source address of every connected client on `localkit/clients`, and Localkit stores it for the matching serial number. The sensor stays `unknown` until the device has connected once. If the broker only ever sees a Docker gateway address, set the address by hand in the **Network** section of the device page — the next connect that carries a real address overwrites it.
:::

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Description |
|------|----------------|-------------|
| Deep Refresh | `deep_refresh` | Firmware flag reported in the settings block |

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Child lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Set Screen Display | `display` | Off | Turns the display/indicator light on or off |
| Click OK Enable | `click_ok_enable` | On | Firmware flag for the physical OK button; the panel notes the meaning is unconfirmed |
| Share Open | `share_open` | Off | Firmware share flag |
| Auto Cleaning | `auto_work` | On | Automatically starts a cleaning cycle after each use |
| Uninterrupted Rotation | `downpos` | Off | Keeps the drum rotating without stopping mid-cycle |
| Avoid Repeated Cleaning | `avoid_repeat` | On | Prevents a new cleaning cycle from starting too soon after the last one |
| Disable auto cleaning for light weight | `underweight` | Off | Skips auto cleaning if the detected weight is below **Minimum Weight** |
| Kitten Protection | `kitten` | Off | Extends the wait time before cleaning to protect kittens that may re-enter the box |
| Litter-saving Mode | `sand_saving` | Off | Adjusts the cycle to use less litter |
| Scheduled Deodorizing | `fixed_time_refresh` | Off | Enables the cloud-managed deodorizing schedule; the schedule rows themselves are managed by the PetKit app |
| Remove Sand | `remove_sand` | On | Firmware flag; the panel notes the meaning is unconfirmed |
| Do not disturb | `disturb_mode` | Off | Suppresses automatic cleaning during the configured quiet hours |
| Deep Cleaning | `deep_clean` | Off | Runs a more thorough cleaning cycle |
| Waste Covering | `bury` | Off | Rotates the drum briefly to cover waste before the full cleaning cycle |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|---------------|---------|---------|-------------|
| Litter Type | `sand_type` | Bentonite/Mineral, Tofu, Sand | Sand | Adjusts sensor thresholds and cleaning behavior based on litter type. The firmware value `0` (unset) is rendered as *Sand* |
| Unit | `unit` | Kilogram, Pound | Kilogram | Weight display unit for the litter weight sensor |
| Language | `language` | English, German, Spanish, Chinese, Italiano, Japanese, Portuguese, Turkish, Russian, French | `de_DE` (German) | Display language on the device screen |
| Time Interval Of Each Cleaning | `auto_interval_min` | 0, 30, 60, 300, 600, 900, 1800, 3600 | 0 | Minimum time between cleaning cycles, in seconds |
| Delayed Cleaning | `still_time` | 0, 30, 60, 300, 600, 900, 1200, 1800, 2400, 3000, 3600 | 30 | Wait time after a visit before cleaning starts, in seconds |
| Stop Time | `stop_time` | 0, 30, 60, 300, 600, 900, 1800, 3600 | 600 | Stop time in seconds; the firmware's meaning is not documented |

All three lists are in seconds. `auto_interval_min` and `stop_time` share one value list — the same one the Crystal and the Ultra accept for `auto_interval_min` — while `still_time` uses the longer delayed-cleaning list those two also use. The Crystal and the Ultra default `still_time` to `1200`; the Pura Max's own default is `30`, so this device is the exception here.

`unit` and `language` translate between a stored value and the label Home Assistant shows: the state template turns the stored value into a label, the command template turns the chosen label back into a value. Both directions must be inverses, otherwise a choice comes back as a different label as soon as the device reports its state.

- **`unit`** stores `0` for Kilogram and `1` for Pound.
- **`language`** stores a locale: `en_US`, `de_DE`, `es_ES`, `zh_CN`, `ja_JP`, `it_IT`, `pt_PT`, `tr_TR`, `ru_RU` and `fr_FR`.

The Purobot Max and the Purobot Ultra declare `unit` as the raw options `0` and `1` and pass the value through, so no translation exists there that could disagree.

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| N50 Durability | `n50Durability` | 0–90 | 1 | 30 | Expected lifespan of the N50 filter in days. Used to calculate the next change reminder. |
| Minimum Weight | `lightest` | 0–10000 | 1 | 1840 | Weight in grams below which auto cleaning is skipped when **Disable auto cleaning for light weight** is on |
| Pet In Tip Limit | `pet_in_tip_limit` | 0–10000 | 1 | 15 | Firmware threshold; the panel notes the meaning is unconfirmed |

## Settings without Home Assistant entities

These exist on the device but are not published to Home Assistant, because they are period windows rather than single values.

| Setting | Key | Section |
|---------|-----|---------|
| Do-not-disturb period | `disturbMultiRange` | Set Clean |
| Light period | `lightMultiRange` | Light Setting |
| Litter weight thresholds | `sandFullWeight` | Set Clean |

## How to Flash Modified Firmware

1. Open the device detail page in the Localkit Web UI.
2. Start Action **Check OTA**.
3. Reboot the device — Localkit will automatically serve the modified firmware and the device will install it.

The firmware is loaded directly from Localkit, no manual file transfer is needed.

::: warning Flash twice
The ESP32 has a fallback partition. You need to repeat the OTA process twice to ensure the modified firmware is written to both partitions — otherwise the device may boot back into the original firmware after a reboot.
:::

::: info Reverting to stock firmware
Reverting to the original stock firmware is currently not implemented.
:::

## K3 Integration

The Pura Max can be paired with a [Petkit K3](../bluetooth-devices/k3) Bluetooth odor spray device. Once paired, the K3 is triggered automatically after each cleaning cycle. Use the **Lightning Start** and **Lightning Stop** buttons to control the K3 manually, or use **Link with K3** / **Unlink from K3** actions to manage the pairing.

→ [K3 Odor Spray documentation](../bluetooth-devices/k3)
