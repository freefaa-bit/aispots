const baseUrl = process.env.AI_SPOTS_BASE_URL || "http://localhost:3000";

const response = await fetch(`${baseUrl}/api/generate`, { method: "POST" });
if (!response.ok) {
  console.error(`Generate failed: ${response.status} ${await response.text()}`);
  process.exit(1);
}

console.log(JSON.stringify(await response.json(), null, 2));
