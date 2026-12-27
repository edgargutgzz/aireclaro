import { createPublicClient } from "@/utils/supabase/public";
import { cachedMapData } from "./cache";

async function fetchPurpleAirSensors() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("purpleair_sensores")
    .select()
    .eq("estatus", "activo")
    .neq("sensor_id", 146946)
    .neq("sensor_id", 56441)
    .neq("sensor_id", 121825) // Grupo Reforma Sierra Madre
    .neq("sensor_id", 221219) // IMPLAN-Sustentabilidad, Saltillo (stuck at 227.4, A 272 vs B 183, 2026-12-02)
    .neq("sensor_id", 292891) // TEC-AMM-RC-004, Juárez (stuck at 217.8, A 264.5 vs B 171.2, 2026-12-26)
    .neq("sensor_id", 292979) // TEC-AMM-RD-003, Escobedo (B ~180-290 vs A ~16, PurpleAir stopped flagging B, 2026-12-26)
    .neq("sensor_id", 221177); // Landin, Saltillo (stuck at 133.5, A 179.6 vs B 87.5, 2026-12-27)
  // purpleair_sensores is a history of every sensor ever registered: when a
  // device moves or is renamed, a new row is added with the same sensor_id and
  // the old row is set to estatus "historico" (kept, never shown, never touched
  // by the hourly job). Done 2026-10-07 for ids 161, 138, 149 (old rows of
  // 227913, 221177, 221261) and 194 (227867, gone from PurpleAir). The .neq
  // list above is a separate, hand-kept hide list for live sensors.

  if (error) {
    console.error("PurpleAir Sensors fetch error:", error);
    throw new Error(`Failed to fetch PurpleAir sensors: ${error.message}`);
  }

  return data || [];
}

export default cachedMapData(fetchPurpleAirSensors, "purpleair-sensors");
