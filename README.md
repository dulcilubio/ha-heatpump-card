# Exhaust Air Heat Pump Card

![Exhaust Air Heat Pump Card schematic with example readings](preview.svg)

A read-only Home Assistant dashboard card for the NIBE F372 exhaust-air heat pump. It shows temperatures, fan activity, compressor state, circulation, auxiliary heater output, and optional power from a dedicated meter. The card reads Home Assistant entities from myUplink or the Nibe Heat Pump integration.

## Install from Marketplace

1. Open **Settings → Marketplace → Add from link** and add `dulcilubio/ha-heatpump-card`.
2. Install **Exhaust Air Heat Pump Card** as a dashboard card.
3. Reload your dashboard, add **Exhaust Air Heat Pump Card**, and expand **Sensor mappings** in the visual editor. Choose an entity for each available measurement. You can also use YAML.

```yaml
type: custom:exhaust-air-heat-pump-card
name: NIBE F372
```

The card uses the F372 alarm entity to find sensors on the same device. If you have multiple pumps or renamed the alarm, set `alarm_entity` to the actual binary sensor. Expand **Sensorkopplingar** to see which sensors were matched. Use `entities` to override individual mappings and add a dedicated power meter in W or kW. For the Nibe Heat Pump integration, select your BT20, BT21, BT2, BT6 and BT7 temperature sensors directly. Choose the live fan speed sensor when it reports percent. Select heating return BT3 for the same circuit as BT2. An auxiliary heater state belongs under **Auxiliary heater status**, while **Auxiliary heater power** takes a power sensor in kW. The following entity IDs are examples.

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
| addition_state | Auxiliary heater status |
| circulation | GP1 circulation pump status |
| current_be1, current_be2, current_be3 | Current readings in A |
| total_power | Optional dedicated electrical power meter |
| alarm | Alarm state |

The ventilation animation follows fan percentage. The optional total power reading comes from your meter. The card interface uses Swedish.
