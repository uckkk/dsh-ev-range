import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "电动车续航估算";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "ev_range",
    description: "电动车续航估算：按参数精确计算，返回详细结果。",
    parameters: {"battery_kwh":{"type":"number","required":true,"description":"电池容量（度）"},"consumption_kwh_100km":{"type":"number","description":"百公里电耗（度），默认14"},"soc":{"type":"number","description":"当前电量（%），默认100"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const battery = Number(a.battery_kwh), consumption = Number(a.consumption_kwh_100km || 14), soc = Number(a.soc || 100) / 100;
  const range = battery / consumption * 100 * soc;
  const winter = r2(range * 0.7);
  return { output: { battery_kwh: battery, consumption_kwh_100km: consumption, soc: soc * 100, range_km: r2(range), winter_range_km: winter, note: "续航=电池容量/百公里电耗×100。冬季低温续航约打7折；高速120km/h电耗显著升高。" } };
})(args),
  }));
}

export { apply, inject, name };
