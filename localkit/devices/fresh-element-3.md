---
title: "PETKIT Fresh Element 3 (Beta) Without the Cloud"
description: "Run the PETKIT Fresh Element 3 feeder locally with Localkit: feeding schedules, OTA and Home Assistant entities, without the cloud."
---

# PETKIT Fresh Element 3 (Beta)

![Petkit Fresh Element 3](../public/fresh-element-3.png)

::: info ESP32 Device
The Fresh Element 3 runs on an ESP32 chip and supports firmware updates over the air (OTA).
:::

::: warning BETA
The Integration of this device is currently in BETA, please report any issues you encounter on Github
:::

The Petkit Fresh Element 3 is an automatic pet feeder. Localkit exposes its full feature set as Home Assistant entities via MQTT and supports scheduled feeding.

## Installation

This model needs no telnet access and no install script — its firmware is updated over the air (OTA).

Its WiFi credentials and the address of this Localkit server can be handed to it directly with **[Bluetooth Provisioning](../overview/provisioning)**, straight from the panel: no PetKit app, no cloud account and no DNS redirect. After the device has joined, Localkit answers its sign-up and the device appears in the device list.

Localkit's modified firmware is installed afterwards over the air — see [How to Flash Modified Firmware](#how-to-flash-modified-firmware).

## Supported Features

- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Food level warning (reported through the `error` sensor as `food_empty` and `food_low`, plus the **Food Level** sensor)
- ✅ Bowl weight sensor
- ✅ Desiccant tracking and reset
- ✅ Child lock
- ✅ Indicator light
- ✅ Voice prompts, volume, and do-not-disturb
- ✅ Surplus food control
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
| Error | `error` | — | Active error: `food_empty`, `food_low`, `door_closed`, or `Ok` when there is none |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Next Desiccant Change in Days | `durability_in_days` | d | Days remaining until the desiccant packet should be replaced |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the feeder |
| Num Limit | `num_limit` | — | Firmware limit on the stored number of events |
| Selected Sound | `selected_sound` | — | Raw sound id chosen for voice prompts, `-1` when none |
| Bowl Weight | `bowl_weight` | g | Last reading reported by the bowl scale |
| Food Level | `food_level` | — | Hopper level: `Empty`, `Low`, `Ok`, or `Unknown` |

`num_limit` and `selected_sound` are reported metadata; neither can be written over MQTT.

::: info Food level and the error sensor
The hopper level reports `0` (empty), `1` (running low) or `2` (enough). The **Food Level** sensor maps it to `Empty`, `Low`, `Ok` or `Unknown`, and the same level drives the **Error** sensor: `0` sets `food_empty`, `1` sets `food_low`, and `2` clears a food warning (`food_empty` or `food_low`) without touching another fault such as a bowl or motor error.
:::

::: info Bowl weight
The bowl-scale reading arrives in the device's eat and feed event reports (and a `weight` field on a property report), so **Bowl Weight** keeps the last reading it received; a report without one does not overwrite it. The device form shows the same reading in a read-only **Bowl Weight** field — press the bowl reset button on the device, with the bowl in place, to zero the scale.
::: info Where the IP address comes from
The D3 firmware never reports its own address, so Localkit learns it from the MQTT broker: the broker publishes the source address of every connected client on `localkit/clients`, and Localkit stores it for the matching serial number. The sensor stays `unknown` until the device has connected once. If the broker only ever sees a Docker gateway address, set the address by hand in the **Network** section of the device page — the next connect that carries a real address overwrites it.
:::

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Indicator Light | `light_mode` | On | Turns the status LED on or off |
| Child lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Voice for Food Dispensing | `sound_enable` | Off | Plays a voice prompt when food is dispensed |
| Voice Prompt | `system_sound_enable` | On | Enables system voice guidance and status announcements |
| Surplus Control | `surplus_control` | On | Enables the leftover food check |
| Do Not Disturb | `disturb_mode` | Off | Suppresses sounds during the quiet period |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|---------------|---------|---------|-------------|
| Amount | `amount` | 10, 15, 20, 25, 30, 35, 40, 45, 50 | 10 | Portion size per dispense in grams |
| Language | `language` | `en_US`, `zh_CN` | `en_US` | Voice prompt language |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant packet in days. Used to calculate the next change reminder. |
| Surplus | `surplus` | 0–500 | 10 | 60 | Scheduled feeds are skipped while the bowl is above this; manual feeds bypass the check |
| Volume | `volume` | 0–9 | 1 | 4 | Speaker volume for voice prompts and dispense sounds |

## Activity Events

Feeding and errors are published as one **Event** entity per device — `history_event`, shown as *Activity* — with an `event_type` attribute rather than as binary sensors. Feeders fire `dispense` (with `source` and `success` attributes) and `error_start` / `error_over`. See [Activity Events](../overview/homeassistant#activity-events).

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

## Feeding Schedules

The feeder supports time-based feeding schedules. Each schedule entry defines a time of day and a portion amount. Schedules are stored in dedicated schedule tables and processed by Localkit to trigger feed actions at the configured times.
