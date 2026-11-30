# Exhaust Air Heat Pump Card

A read-only Home Assistant dashboard card for the NIBE F372 exhaust-air heat pump. It shows temperatures, fan activity, compressor state, circulation, auxiliary heater output, and optional power from a dedicated meter. The card reads Home Assistant entities from myUplink.

## Install from Marketplace

1. Open **Settings → Marketplace → Add from link** and add `dulcilubio/ha-heatpump-card`.
2. Install **Exhaust Air Heat Pump Card** as a dashboard card.
3. Reload your dashboard, add a manual card, and use this configuration.

```yaml
type: custom:exhaust-air-heat-pump-card
name: NIBE F372
```

The card uses the F372 alarm entity to find sensors on the same device. If you have multiple pumps or renamed the alarm, set `alarm_entity` to the actual binary sensor. Expand **Sensorkopplingar** to see which sensors were matched. Use `entities` to override individual mappings and add a dedicated power meter in W or kW. The following entity IDs are examples.

```yaml
type: custom:exhaust-air-heat-pump-card
alarm_entity: binary_sensor.example_f372_alarm
entities:
  fan: sensor.example_f372_fan
  total_power: sensor.example_heat_pump_power
```

| Key | Reading |
| --- | --- |
| exhaust, extract | BT20 extract air and BT21 exhaust air |
| fan | Fan percentage |
| compressor | Compressor state |
| supply, return | BT2 supply and BT3 return |
| hot_water_top, hot_water | BT7 tank top and BT6 charging |
| outdoor | Outdoor temperature |
| addition | Auxiliary heater output in kW |
| circulation | GP1 circulation pump status |
| current_be1, current_be2, current_be3 | Current readings in A |
| total_power | Optional dedicated electrical power meter |
| alarm | Alarm state |

The ventilation animation follows fan percentage. The optional total power reading comes from your meter. The card interface uses Swedish.
